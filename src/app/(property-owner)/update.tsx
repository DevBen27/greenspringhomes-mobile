import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput, View, } from "react-native";
import { Feather } from "@expo/vector-icons";
import { isAxiosError } from "axios";
import api from "@/services/api";
import { useAuth } from "@/context/use-auth";

const UpdateInfo = () => {
  const { currentUser, setCurrentUser, loading } = useAuth();
  const [saving, setSaving] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState( currentUser?.phoneNumber ?? "" );
  const [whatsappNumber, setWhatsappNumber] = useState( currentUser?.whatsappNumber ?? "" );
  const [contactVisibility, setContactVisibility] = useState( currentUser?.contactVisibility ?? false );

  // Sync form values when the authenticated user loads
  useEffect(() => {
    if (currentUser) {
      setPhoneNumber(currentUser.phoneNumber ?? "");
      setWhatsappNumber(currentUser.whatsappNumber ?? "");
      setContactVisibility(currentUser.contactVisibility ?? false);
    }
  }, [currentUser]);

  const handleSubmit = async () => {
    if (!phoneNumber.trim() && !whatsappNumber.trim()) {
      Alert.alert(
        "Contact Required",
        "Enter at least one contact number."
      );
      return;
    }

    if (!contactVisibility) {
      Alert.alert(
        "Contact Visibility Required",
        "Please enable contact visibility so tenants can reach you."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await api.patch("/api/auth/me", {
        phoneNumber: phoneNumber.trim() || null,
        whatsappNumber: whatsappNumber.trim() || null,
        contactVisibility,
      });

      setCurrentUser(response.data.user);

      Alert.alert(
        "Success",
        "Contact information updated successfully!"
      );
    } catch (error: unknown) {
      console.error("UPDATE CONTACT ERROR:", error);

      if (isAxiosError<{ message?: string }>(error)) {
        Alert.alert(
          "Update Failed",
          error.response?.data?.message ??
            "Unable to update contact information."
        );
      } else {
        Alert.alert(
          "Error",
          "An unexpected error occurred."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Authentication loading
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  // Only property owners can access this page
  if (!currentUser || currentUser.role !== "propertyOwner") {
    return (
      <View style={styles.accessDenied}>
        <Feather
          name="alert-circle"
          size={32}
          color="#DC2626"
        />

        <Text style={styles.accessDeniedText}>
          This page is only available to property owners.
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              Contact Information
            </Text>

            <Text style={styles.subtitle}>
              Update how interested tenants can reach you about your properties.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Feather
                  name="phone"
                  size={18}
                  color="#059669"
                />

                <Text style={styles.label}>
                  Phone Number
                </Text>
              </View>

              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="+2348012345678"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                autoComplete="tel"
                style={styles.input}
              />
            </View>

            {/* WhatsApp Number */}
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Feather
                  name="message-circle"
                  size={18}
                  color="#059669"
                />

                <Text style={styles.label}>
                  WhatsApp Number
                </Text>
              </View>

              <TextInput
                value={whatsappNumber}
                onChangeText={setWhatsappNumber}
                placeholder="+2348012345678"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                autoComplete="tel"
                style={styles.input}
              />

              <Text style={styles.helperText}>
                Use international format, for example +2348012345678.
              </Text>
            </View>

            {/* Contact Visibility */}
            <View style={styles.visibilityContainer}>
              <View style={styles.visibilityContent}>
                <View style={styles.labelContainer}>
                  <Feather
                    name="eye"
                    size={19}
                    color="#059669"
                  />

                  <Text style={styles.visibilityTitle}>
                    Show Contact Information
                  </Text>
                </View>

                <Text style={styles.visibilityDescription}>
                  Allow interested tenants to see your contact information
                  when viewing your property listings.
                </Text>
              </View>

              <Switch
                value={contactVisibility}
                onValueChange={setContactVisibility}
                trackColor={{
                  false: "#CBD5E1",
                  true: "#6EE7B7",
                }}
                thumbColor={
                  contactVisibility ? "#059669" : "#F8FAFC"
                }
                ios_backgroundColor="#CBD5E1"
              />
            </View>

            {/* Submit Button */}
            <Pressable
              onPress={handleSubmit}
              disabled={saving}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && !saving && styles.buttonPressed,
                saving && styles.buttonDisabled,
              ]}
            >
              {saving ? (
                <>
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />

                  <Text style={styles.submitButtonText}>
                    Saving Changes...
                  </Text>
                </>
              ) : (
                <>
                  <Feather
                    name="save"
                    size={19}
                    color="#FFFFFF"
                  />

                  <Text style={styles.submitButtonText}>
                    Save Contact Information
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default UpdateInfo;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },

  accessDenied: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
  },

  accessDeniedText: {
    fontSize: 15,
    color: "#DC2626",
    textAlign: "center",
    fontWeight: "500",
  },

  header: {
    marginBottom: 24,
  },

  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: "#64748B",
    marginTop: 8,
  },

  form: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 20,
    gap: 24,
  },

  inputGroup: {
    gap: 10,
  },

  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
  },

  input: {
    width: "100%",
    height: 50,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },

  helperText: {
    fontSize: 12,
    color: "#94A3B8",
    lineHeight: 18,
  },

  visibilityContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
  },

  visibilityContent: {
    flex: 1,
    gap: 9,
  },

  visibilityTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    flexShrink: 1,
  },

  visibilityDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: "#64748B",
  },

  submitButton: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: "#059669",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  buttonPressed: {
    backgroundColor: "#047857",
    opacity: 0.9,
  },

  buttonDisabled: {
    opacity: 0.6,
  },
});
