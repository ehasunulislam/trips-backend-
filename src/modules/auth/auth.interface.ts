export interface IRegisterUser {
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  password: string;
  confirmPassword: string;
}

export interface ILoginUser {
  email: string;
  password: string;
}