"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { MessageCircle, Send, User, Calendar, Star, Reply, ChevronDown, ChevronUp, Trash2, Shield } from "lucide-react";

interface Comment {
  id: number;
  content: string;
  sender: string;
  email: string;
  rating?: number;
  isAdmin: boolean;
  createdAt: string;
  parentId?: number;
  user?: {
    name: string;
    image?: string;
  };
  replies?: Comment[];
}

interface ProductCommentsProps {
  productId: number;
  productName: string;
}

// Move CommentItem outside the main component to prevent re-renders
const CommentItem = ({ 
  comment, 
  isReply = false, 
  onToggleReplies, 
  onDeleteComment, 
  onShowReplyForm, 
  showReplyForm, 
  newReply, 
  onReplyChange, 
  onSubmitReply, 
  onCancelReply, 
  expandedReplies, 
  isCurrentUserAdmin, 
  formatDate, 
  renderStars 
}: { 
  comment: Comment; 
  isReply?: boolean;
  onToggleReplies: (id: number) => void;
  onDeleteComment: (id: number) => void;
  onShowReplyForm: (id: number) => void;
  showReplyForm: number | null;
  newReply: { content: string; sender: string; email: string };
  onReplyChange: (field: string, value: string) => void;
  onSubmitReply: (parentId: number) => void;
  onCancelReply: () => void;
  expandedReplies: Set<number>;
  isCurrentUserAdmin: () => boolean;
  formatDate: (date: string) => string;
  renderStars: (rating: number) => JSX.Element[];
}) => (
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
              <Badge variant="secondary" className="text-xs">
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

          {/* Reply button for parent comments */}
          {!isReply && (
            <div className="mt-3 flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onShowReplyForm(comment.id)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Reply className="h-4 w-4 mr-1" />
                پاسخ
              </Button>
              
              {/* Delete button for admin users */}
              {isCurrentUserAdmin() && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDeleteComment(comment.id)}
                  className="text-red-600 hover:text-red-700 border-red-200"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  حذف
                </Button>
              )}
              
              {comment.replies && comment.replies.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToggleReplies(comment.id)}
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

          {/* Delete button for replies (admin only) */}
          {isReply && isCurrentUserAdmin() && (
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDeleteComment(comment.id)}
                className="text-red-600 hover:text-red-700 border-red-200"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                حذف
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Reply form */}
      {showReplyForm === comment.id && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">نام *</label>
              <Input
                value={newReply.sender}
                onChange={(e) => onReplyChange('sender', e.target.value)}
                placeholder="نام شما"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">ایمیل *</label>
              <Input
                type="email"
                value={newReply.email}
                onChange={(e) => onReplyChange('email', e.target.value)}
                placeholder="example@email.com"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">پاسخ *</label>
              <Textarea
                value={newReply.content}
                onChange={(e) => onReplyChange('content', e.target.value)}
                placeholder="پاسخ خود را بنویسید..."
                rows={3}
                autoFocus
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onCancelReply}
              >
                انصراف
              </Button>
              <Button
                size="sm"
                onClick={() => onSubmitReply(comment.id)}
              >
                <Send className="h-4 w-4 mr-1" />
                ارسال پاسخ
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Replies */}
      {comment.replies && comment.replies.length > 0 && expandedReplies.has(comment.id) && (
        <div className="mt-4 space-y-3">
          {comment.replies.map((reply) => (
            <CommentItem 
              key={reply.id} 
              comment={reply} 
              isReply={true}
              onToggleReplies={onToggleReplies}
              onDeleteComment={onDeleteComment}
              onShowReplyForm={onShowReplyForm}
              showReplyForm={showReplyForm}
              newReply={newReply}
              onReplyChange={onReplyChange}
              onSubmitReply={onSubmitReply}
              onCancelReply={onCancelReply}
              expandedReplies={expandedReplies}
              isCurrentUserAdmin={isCurrentUserAdmin}
              formatDate={formatDate}
              renderStars={renderStars}
            />
          ))}
        </div>
      )}
    </CardContent>
  </Card>
);

export function ProductComments({ productId, productName }: ProductCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState<number | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Set<number>>(new Set());
  const [newComment, setNewComment] = useState({
    content: "",
    sender: "",
    email: "",
    rating: 5
  });
  const [newReply, setNewReply] = useState({
    content: "",
    sender: "",
    email: ""
  });

  useEffect(() => {
    fetchComments();
  }, [productId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/comments?productId=${productId}`);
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

  const handleSubmitComment = async () => {
    if (!newComment.content.trim() || !newComment.sender.trim() || !newComment.email.trim()) {
      toast.error('لطفاً تمام فیلدها را پر کنید');
      return;
    }

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newComment,
          productId,
        }),
      });

      if (response.ok) {
        toast.success('نظر شما با موفقیت ثبت شد');
        setNewComment({ content: "", sender: "", email: "", rating: 5 });
        setShowCommentForm(false);
        fetchComments();
      } else {
        const error = await response.json();
        toast.error(error.error || 'خطا در ثبت نظر');
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      toast.error('خطا در ثبت نظر');
    }
  };

  const handleSubmitReply = async (parentId: number) => {
    if (!newReply.content.trim() || !newReply.sender.trim() || !newReply.email.trim()) {
      toast.error('لطفاً تمام فیلدها را پر کنید');
      return;
    }

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newReply,
          productId,
          parentId,
        }),
      });

      if (response.ok) {
        toast.success('پاسخ شما با موفقیت ثبت شد');
        setNewReply({ content: "", sender: "", email: "" });
        setShowReplyForm(null);
        fetchComments();
      } else {
        const error = await response.json();
        toast.error(error.error || 'خطا در ثبت پاسخ');
      }
    } catch (error) {
      console.error('Error submitting reply:', error);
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

  // Simple admin detection - you can replace this with your actual admin detection logic
  const isCurrentUserAdmin = () => {
    // This is a simple check - replace with your actual admin detection
    // For example, check localStorage, session, or a prop passed from parent
    return localStorage.getItem('isAdmin') === 'true' || 
           window.location.pathname.includes('/admin') ||
           document.cookie.includes('admin=true');
  };

  // Use useCallback for event handlers to prevent re-renders
  const handleReplyChange = useCallback((field: string, value: string) => {
    setNewReply(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleCancelReply = useCallback(() => {
    setShowReplyForm(null);
    setNewReply({ content: "", sender: "", email: "" });
  }, []);

  const handleToggleReplies = useCallback((commentId: number) => {
    const newExpanded = new Set(expandedReplies);
    if (newExpanded.has(commentId)) {
      newExpanded.delete(commentId);
    } else {
      newExpanded.add(commentId);
    }
    setExpandedReplies(newExpanded);
  }, [expandedReplies]);

  const handleShowReplyForm = useCallback((commentId: number) => {
    setShowReplyForm(commentId);
  }, []);

  const memoizedHandleDeleteComment = useCallback(handleDeleteComment, []);
  const memoizedHandleSubmitReply = useCallback(handleSubmitReply, [newReply, productId]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          نظرات و امتیازات ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Comment Button */}
        <Dialog open={showCommentForm} onOpenChange={setShowCommentForm}>
          <DialogTrigger asChild>
            <Button className="w-full">
              <MessageCircle className="mr-2 h-4 w-4" />
              افزودن نظر
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>افزودن نظر برای {productName}</DialogTitle>
              <DialogDescription>
                نظر و امتیاز خود را برای این محصول ثبت کنید
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">امتیاز</label>
                <div className="flex items-center gap-1 mt-1">
                  {renderStars(newComment.rating)}
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={newComment.rating}
                  onChange={(e) => setNewComment(prev => ({ ...prev, rating: parseInt(e.target.value) }))}
                  className="w-full mt-2"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">نام *</label>
                <Input
                  value={newComment.sender}
                  onChange={(e) => setNewComment(prev => ({ ...prev, sender: e.target.value }))}
                  placeholder="نام شما"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">ایمیل *</label>
                <Input
                  type="email"
                  value={newComment.email}
                  onChange={(e) => setNewComment(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="example@email.com"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">نظر *</label>
                <Textarea
                  value={newComment.content}
                  onChange={(e) => setNewComment(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="نظر خود را بنویسید..."
                  rows={4}
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowCommentForm(false)}
              >
                انصراف
              </Button>
              <Button onClick={handleSubmitComment}>
                <Send className="mr-2 h-4 w-4" />
                ارسال نظر
              </Button>
            </div>
          </DialogContent>
        </Dialog>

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
            <p className="text-sm text-muted-foreground mt-2">اولین نفری باشید که نظر می‌دهد!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem 
                key={comment.id} 
                comment={comment} 
                onToggleReplies={handleToggleReplies}
                onDeleteComment={memoizedHandleDeleteComment}
                onShowReplyForm={handleShowReplyForm}
                showReplyForm={showReplyForm}
                newReply={newReply}
                onReplyChange={handleReplyChange}
                onSubmitReply={memoizedHandleSubmitReply}
                onCancelReply={handleCancelReply}
                expandedReplies={expandedReplies}
                isCurrentUserAdmin={isCurrentUserAdmin}
                formatDate={formatDate}
                renderStars={renderStars}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
} 