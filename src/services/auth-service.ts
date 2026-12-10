import * as SecureStore from "expo-secure-store";
import api from "./api";
import type { User, VerifyEmailResponse, ServiceProviderProfile, } from "../context/auth-context";

interface AuthResponse {
  token: string;
  user: User;
}

interface LoginResponse {
  token: string;
}

interface UserResponse {
  user: User;
}

interface RegistrationResponse {
  email: string;
}

// Save authentication token
const saveToken = async (token: string): Promise<void> => {
  if (!token) {
    throw new Error("Authentication token was not returned.");
  }

  await SecureStore.setItemAsync("token", token);
};

// Get currently authenticated user
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<UserResponse>("/api/auth/me");

  return response.data.user;
};

// Login
export const loginUser = async (
  email: string,
  password: string
): Promise<User> => {
  const response = await api.post<LoginResponse>(
    "/api/auth/login",
    {
      email,
      password,
    }
  );

  await saveToken(response.data.token);

  return getCurrentUser();
};

// Register tenant
export const registerTenant = async (
  firstname: string,
  lastname: string,
  email: string,
  password: string
): Promise<{ email: string }> => {
  const response = await api.post<RegistrationResponse>(
    "/api/auth/register/tenant",
    {
      firstname,
      lastname,
      email,
      password,
    }
  );

  return {
    email: response.data.email,
  };
};

// Register property owner
export const registerPropertyOwner = async (
  firstname: string,
  lastname: string,
  email: string,
  password: string
): Promise<{ email: string }> => {
  const response = await api.post<RegistrationResponse>(
    "/api/auth/register/property-owner",
    {
      firstname,
      lastname,
      email,
      password,
    }
  );

  return {
    email: response.data.email,
  };
};

// Register service provider
export const registerServiceProvider = async (
  firstname: string,
  lastname: string,
  email: string,
  password: string
): Promise<{ email: string }> => {
  const response = await api.post<RegistrationResponse>(
    "/api/auth/register/service-provider",
    {
      firstname,
      lastname,
      email,
      password,
    }
  );

  return {
    email: response.data.email,
  };
};

// Verify email
export const verifyEmail = async (
  email: string,
  code: string
): Promise<VerifyEmailResponse> => {
  const response = await api.post<VerifyEmailResponse>(
    "/api/auth/verify-email",
    {
      email,
      code,
    }
  );

  return response.data;
};

// Google login
export const googleLogin = async (
  credential: string
): Promise<User> => {
  const response = await api.post<LoginResponse>(
    "/api/auth/google",
    {
      credential,
    }
  );

  await saveToken(response.data.token);

  return getCurrentUser();
};

// Google tenant registration
export const googleRegisterTenant = async (
  credential: string
): Promise<User> => {
  return googleRegister(
    "/api/auth/google/register/tenant",
    credential
  );
};

// Google property owner registration
export const googleRegisterPropertyOwner = async (
  credential: string
): Promise<User> => {
  return googleRegister(
    "/api/auth/google/register/property-owner",
    credential
  );
};

// Google service provider registration
export const googleRegisterServiceProvider = async (
  credential: string
): Promise<User> => {
  return googleRegister(
    "/api/auth/google/register/service-provider",
    credential
  );
};

// Shared Google registration implementation
const googleRegister = async (
  endpoint: string,
  credential: string
): Promise<User> => {
  const response = await api.post<AuthResponse>(
    endpoint,
    {
      credential,
    }
  );

  const { token, user } = response.data;

  if (!token || !user) {
    throw new Error("Invalid registration response from server.");
  }

  await saveToken(token);

  return user;
};

// Get service provider profile
export const getServiceProviderProfile = async (): Promise<ServiceProviderProfile> => {
  const response = await api.get<{
    profile: ServiceProviderProfile;
  }>("/api/service-providers/profile");

  return response.data.profile;
};

// Logout
export const logoutUser = async (): Promise<void> => {
  await SecureStore.deleteItemAsync("token");
};
