"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { MessageCircle, Send, User, Calendar, Star, Reply, ChevronDown, ChevronUp, Shield, Trash2 } from "lucide-react";

interface Comment {
  id: number;
  content: string;
  sender: string;
  email: string;
  rating?: number;
  isAdmin: boolean;
  createdAt: string;
  parentId?: number;
  productId?: number;
  repairId?: number;
  user?: {
    name: string;
    image?: string;
  };
  replies?: Comment[];
}

interface AdminCommentManagerProps {
  productId?: number;
  repairId?: number;
}

export function AdminCommentManager({ productId, repairId }: AdminCommentManagerProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState<number | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Set<number>>(new Set());
  const [newReply, setNewReply] = useState({
    content: ""
  });

  useEffect(() => {
    fetchComments();
  }, [productId, repairId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (productId) params.append('productId', productId.toString());
      if (repairId) params.append('repairId', repairId.toString());
      
      const response = await fetch(`/api/comments?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAdminReply = async (parentId: number) => {
    if (!newReply.content.trim()) {
      toast.error('لطفاً محتوای پاسخ را وارد کنید');
      return;
    }

    try {
      const response = await fetch('/api/comments/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newReply.content,
          parentId,
          productId,
          repairId,
        }),
      });

      if (response.ok) {
        toast.success('پاسخ ادمین با موفقیت ثبت شد');
        setNewReply({ content: "" });
        setShowReplyForm(null);
        fetchComments();
      } else {
        const error = await response.json();
        toast.error(error.error || 'خطا در ثبت پاسخ');
      }
    } catch (error) {
      console.error('Error submitting admin reply:', error);
      toast.error('خطا در ثبت پاسخ');
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('آیا از حذف این نظر مطمئن هستید؟ این عمل قابل بازگشت نیست.')) {
      return;
    }

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('نظر با موفقیت حذف شد');
        fetchComments();
      } else {
        const error = await response.json();
        toast.error(error.error || 'خطا در حذف نظر');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('خطا در حذف نظر');
    }
  };

  const toggleReplies = (commentId: number) => {
    const newExpanded = new Set(expandedReplies);
    if (newExpanded.has(commentId)) {
      newExpanded.delete(commentId);
    } else {
      newExpanded.add(commentId);
    }
    setExpandedReplies(newExpanded);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => (
    <Card className={`${isReply ? 'mr-8 border-r-2 border-blue-200' : 'border-l-4 border-l-primary'}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={comment.user?.image} />
            <AvatarFallback>
              {comment.isAdmin ? (
                <Shield className="h-5 w-5" />
              ) : (
                <User className="h-5 w-5" />
              )}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-medium">{comment.sender}</span>
              {comment.isAdmin && (
                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                  ادمین
                </Badge>
              )}
              {comment.rating && !isReply && (
                <div className="flex items-center gap-1">
                  {renderStars(comment.rating)}
                </div>
              )}
            </div>
            
            <p className="text-sm text-muted-foreground mb-2">
              {formatDate(comment.createdAt)}
            </p>
            
            <p className="text-sm leading-relaxed">
              {comment.content}
            </p>

            {/* Admin controls and reply button */}
            {!isReply && (
              <div className="mt-3 flex items-center gap-2">
                {!comment.isAdmin && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowReplyForm(comment.id)}
                    className="text-green-600 hover:text-green-700 border-green-200"
                  >
                    <Reply className="h-4 w-4 mr-1" />
                    پاسخ ادمین
                  </Button>
                )}
                
                {/* Delete button for admin */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteComment(comment.id)}
                  className="text-red-600 hover:text-red-700 border-red-200"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  حذف
                </Button>
                
                {comment.replies && comment.replies.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleReplies(comment.id)}
                    className="text-gray-600 hover:text-gray-700"
                  >
                    {expandedReplies.has(comment.id) ? (
                      <ChevronUp className="h-4 w-4 mr-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 mr-1" />
                    )}
                    {comment.replies.length} پاسخ
                  </Button>
                )}
              </div>
            )}

            {/* Delete button for replies */}
            {isReply && (
              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteComment(comment.id)}
                  className="text-red-600 hover:text-red-700 border-red-200"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  حذف
                </Button>
              </div>
            )}

            {/* Show replies count for admin comments */}
            {!isReply && comment.isAdmin && comment.replies && comment.replies.length > 0 && (
              <div className="mt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleReplies(comment.id)}
                  className="text-gray-600 hover:text-gray-700"
                >
                  {expandedReplies.has(comment.id) ? (
                    <ChevronUp className="h-4 w-4 mr-1" />
                  ) : (
                    <ChevronDown className="h-4 w-4 mr-1" />
                  )}
                  {comment.replies.length} پاسخ
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Admin reply form */}
        {showReplyForm === comment.id && (
          <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-green-800">پاسخ ادمین *</label>
                <Textarea
                  value={newReply.content}
                  onChange={(e) => setNewReply(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="پاسخ ادمین را بنویسید..."
                  rows={3}
                  className="border-green-300 focus:border-green-500"
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowReplyForm(null);
                    setNewReply({ content: "" });
                  }}
                >
                  انصراف
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleSubmitAdminReply(comment.id)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Send className="h-4 w-4 mr-1" />
                  ارسال پاسخ ادمین
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && expandedReplies.has(comment.id) && (
          <div className="mt-4 space-y-3">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} isReply={true} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-blue-600" />
          مدیریت نظرات ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Comments List */}
        {loading ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">در حال بارگذاری نظرات...</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">هنوز نظری برای این محصول ثبت نشده است</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem key={comment.id} comment={comment} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
} 