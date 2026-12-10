import { useEffect, useState, type ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import axios from "axios";
import api from "../services/api";

import { AuthContext, type ServiceProviderProfile, type User, type VerifyEmailResponse, } from "./auth-context";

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

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [serviceProviderProfile, setServiceProviderProfile] =
    useState<ServiceProviderProfile | null>(null);

  // Restore logged-in user when the app starts
  useEffect(() => {
    let cancelled = false;

    const restoreUser = async () => {
      try {
        const token = await SecureStore.getItemAsync("token");

        if (!token) {
          if (!cancelled) {
            setCurrentUser(null);
          }
          return;
        }

        const response = await api.get<UserResponse>("/api/auth/me");

        if (!cancelled) {
          setCurrentUser(response.data.user);
        }
      } catch (error: unknown) {
        if (cancelled) return;

        console.error("Failed to restore user:", error);

        if (axios.isAxiosError(error)) {
          const status = error.response?.status;

          if (status === 401) {
            await SecureStore.deleteItemAsync("token");
            setCurrentUser(null);
          } else {
            console.warn(
              "Unable to restore user right now. Token preserved."
            );
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    restoreUser();

    return () => {
      cancelled = true;
    };
  }, []);

  // Login existing user
  const login = async (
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

    const token = response.data.token;

    if (!token) {
      throw new Error("Authentication token was not returned.");
    }

    await SecureStore.setItemAsync("token", token);

    const userResponse = await api.get<UserResponse>("/api/auth/me");

    const user = userResponse.data.user;

    setCurrentUser(user);

    return user;
  };

  // Register tenant
  const register = async (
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
  const registerOwner = async (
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
  const registerServiceProvider = async (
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
  const verifyEmail = async (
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

  // Logout
  const logout = async (): Promise<void> => {
    await SecureStore.deleteItemAsync("token");

    setCurrentUser(null);
    setServiceProviderProfile(null);
  };

  // Google Login
  const googleLogin = async (
    credential: string
  ): Promise<User> => {
    const response = await api.post<LoginResponse>(
      "/api/auth/google",
      {
        credential,
      }
    );

    const token = response.data.token;

    if (!token) {
      throw new Error("Authentication token was not returned.");
    }

    await SecureStore.setItemAsync("token", token);

    const userResponse = await api.get<UserResponse>("/api/auth/me");

    const user = userResponse.data.user;

    setCurrentUser(user);

    return user;
  };

  // Google tenant registration
  const googleRegisterTenant = async (
    credential: string
  ): Promise<User> => {
    const response = await api.post<AuthResponse>(
      "/api/auth/google/register/tenant",
      {
        credential,
      }
    );

    const { token, user } = response.data;

    if (!token || !user) {
      throw new Error("Invalid registration response from server.");
    }

    await SecureStore.setItemAsync("token", token);
    setCurrentUser(user);

    return user;
  };

  // Google property owner registration
  const googleRegisterPropertyOwner = async (
    credential: string
  ): Promise<User> => {
    const response = await api.post<AuthResponse>(
      "/api/auth/google/register/property-owner",
      {
        credential,
      }
    );

    const { token, user } = response.data;

    if (!token || !user) {
      throw new Error("Invalid registration response from server.");
    }

    await SecureStore.setItemAsync("token", token);
    setCurrentUser(user);

    return user;
  };

  // Google service provider registration
  const googleRegisterServiceProvider = async (
    credential: string
  ): Promise<User> => {
    const response = await api.post<AuthResponse>(
      "/api/auth/google/register/service-provider",
      {
        credential,
      }
    );

    const { token, user } = response.data;

    if (!token || !user) {
      throw new Error("Invalid registration response from server.");
    }

    await SecureStore.setItemAsync("token", token);
    setCurrentUser(user);

    return user;
  };

  // Get service provider profile
  const getServiceProviderProfile = async (): Promise<void> => {
    const response = await api.get<{
      profile: ServiceProviderProfile;
    }>("/api/service-providers/profile");

    setServiceProviderProfile(response.data.profile);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        loading,
        login,
        register,
        registerOwner,
        registerServiceProvider,
        verifyEmail,
        logout,
        googleLogin,
        googleRegisterTenant,
        googleRegisterPropertyOwner,
        googleRegisterServiceProvider,
        serviceProviderProfile,
        getServiceProviderProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
