
import type { Href } from "expo-router";

type AuthUser = {
  role: string;
  onboardingCompleted?: boolean;
};

export function getHomeRoute(user: AuthUser): Href | null {
  switch (user.role) {
    case "tenant":
      return user.onboardingCompleted
        ? "/(tenant)/tenant-home"
        : "/(public)/onboarding/tenant";

    case "propertyOwner":
      return user.onboardingCompleted
        ? "/(property-owner)/property-owner-home"
        : "/(public)/onboarding/property-owner";

    case "serviceProvider":
      return user.onboardingCompleted
        ? "/service-provider/service-provider-home"
        : "/(public)/onboarding/service-provider";

    case "admin":
      return "/admin/admin-home";

    default:
      return null;
  }
}
