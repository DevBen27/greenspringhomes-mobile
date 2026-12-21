import { View, Text, StyleSheet, Pressable, } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useAuth } from "@/context/use-auth";

const CompleteContactBanner = () => {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  // Wait for authentication to finish
  if (loading || !currentUser) return null;

  // Only property owners should see this banner
  if (currentUser.role !== "propertyOwner") return null;

  const hasPhone = Boolean(currentUser.phoneNumber?.trim());
  const hasWhatsapp = Boolean(currentUser.whatsappNumber?.trim());
  const isVisible = currentUser.contactVisibility === true;

  // Require at least one contact method and permission to display it
  const isContactComplete = (hasPhone || hasWhatsapp) && isVisible;

  if (isContactComplete) return null;

  return (
    <View
      accessibilityRole="summary"
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Feather
            name="alert-circle"
            size={24}
            color="#B45309"
          />
        </View>

        {/* Content */}
        <View style={styles.textContainer}>
          <View style={styles.headingContainer}>
            <Text style={styles.heading}>
              Complete Your Contact Information
            </Text>

            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                Action Required
              </Text>
            </View>
          </View>

          <Text style={styles.description}>
            Interested tenants need a way to reach you about your
            listed properties. Add your phone or WhatsApp number
            and enable contact visibility so tenants can get in touch.
          </Text>

          {/* Reminder */}
          <View style={styles.reminder}>
            <Feather
              name="phone"
              size={16}
              color="#92400E"
            />

            <Text style={styles.reminderText}>
              Your contact details will only be shown publicly
              when you enable contact visibility.
            </Text>
          </View>

          {/* Action */}
                    <Pressable
                onPress={() =>
                    router.push("/(property-owner)/update" as Href)
                }
                style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed,
                ]}
                >
                <Text style={styles.buttonText}>
                    Update Contact Information
                </Text>

                <Feather
                    name="arrow-right"
                    size={17}
                    color="#FFFFFF"
                />
                </Pressable>
        </View>
      </View>
    </View>
  );
};

export default CompleteContactBanner;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 16,
    padding: 20,
    overflow: "hidden",
  },

  content: {
    flexDirection: "column",
    gap: 16,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
  },

  textContainer: {
    flex: 1,
    minWidth: 0,
  },

  headingContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },

  heading: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    flexShrink: 1,
  },

  badge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#92400E",
  },

  description: {
    fontSize: 14,
    lineHeight: 24,
    color: "#475569",
  },

  reminder: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 16,
  },

  reminderText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: "#92400E",
  },

  button: {
    marginTop: 20,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "#059669",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    alignSelf: "flex-start",
  },

  buttonPressed: {
    backgroundColor: "#047857",
    opacity: 0.85,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
