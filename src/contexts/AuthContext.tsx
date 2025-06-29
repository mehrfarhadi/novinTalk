'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface Permission {
  id: string;
  name: string;
  description: string;
}

interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  isSuperAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  hasPermission: (permissionName: string) => boolean;
  hasRole: (roleName: string) => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // اینجا می‌توانید اطلاعات کاربر را از API دریافت کنید
    const fetchUser = async () => {
      try {
        // برای تست، یک کاربر سوپر ادمین می‌سازیم
        const mockUser: User = {
          id: '1',
          name: 'Admin User',
          email: 'admin@example.com',
          isSuperAdmin: true,
          roles: [
            {
              id: '1',
              name: 'admin',
              permissions: [
                { id: '1', name: 'companies.view', description: 'View companies' },
                { id: '2', name: 'companies.delete', description: 'Delete companies' },
                { id: '3', name: 'companies.edit', description: 'Edit companies' },
                { id: '4', name: 'companies.create', description: 'Create companies' },
              ],
            },
          ],
        };
        
        setUser(mockUser);
        
        // در حالت واقعی، این کد را استفاده کنید:
        // const response = await fetch('/api/auth/me');
        // const data = await response.json();
        // setUser(data);
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  const hasPermission = (permissionName: string): boolean => {
    if (!user) return false;
    
    // اگر کاربر سوپر ادمین است، همه دسترسی‌ها را دارد
    if (user.isSuperAdmin) return true;
    
    return user.roles.some(role =>
      role.permissions.some(permission => permission.name === permissionName)
    );
  };

  const hasRole = (roleName: string): boolean => {
    if (!user) return false;
    
    // اگر کاربر سوپر ادمین است، همه نقش‌ها را دارد
    if (user.isSuperAdmin) return true;
    
    return user.roles.some(role => role.name === roleName);
  };

  return (
    <AuthContext.Provider value={{ user, hasPermission, hasRole, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 