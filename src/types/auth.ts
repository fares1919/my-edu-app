export interface AdminUser {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

export interface ParentUser {
  id: string;
  name: string;
  code: string; // Unique code généré par l'admin
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSession {
  adminId: string;
  username: string;
  loggedInAt: string;
}

export interface ParentSession {
  parentId: string;
  name: string;
  code: string;
  loggedInAt: string;
}
