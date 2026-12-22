export interface IRegisterUser {
  name: string;
  email: string;
  role?: "PASSENGER" | "DRIVER";
  password: string;
  confirmPassword: string;
}

export interface ILoginUser {
  email: string;
  password: string;
}

export interface IVerifiedEmail {
  email: string;
  otp: string;
}

export interface IForgotPassword {
  email: string;
  otp: string;
}

export interface IResetPassword {
  email: string;
  newPassword: string;
  confirmPassword: string;
}
