
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import axios from "axios";

import { useAuth } from "@/context/use-auth";
import api from "@/services/api";

type SettingsTab = "profile" | "security" | "account";

interface ApiErrorResponse {
  message?: string;
}

interface ProfileForm {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  whatsapp: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const OwnerSettings = () => {
  const { currentUser, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [profile, setProfile] = useState<ProfileForm>({
    firstname: currentUser?.firstname ?? "",
    lastname: currentUser?.lastname ?? "",
    email: currentUser?.email ?? "",
    phone: currentUser?.phoneNumber ?? "",
    whatsapp: currentUser?.whatsappNumber ?? "",
  });

  const [passwords, setPasswords] = useState<PasswordForm>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const getInitials = () => {
    const initials = `${profile.firstname.trim().charAt(0)}${profile.lastname
      .trim()
      .charAt(0)}`.toUpperCase();

    return initials || "GS";
  };

  const updateProfileField = (
    field: keyof ProfileForm,
    value: string
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updatePasswordField = (
    field: keyof PasswordForm,
    value: string
  ) => {
    setPasswords((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleProfileSave = async () => {
    if (!profile.firstname.trim() || !profile.lastname.trim()) {
      Alert.alert(
        "Missing information",
        "First name and last name are required."
      );
      return;
    }

    setIsSaving(true);

    try {
      const response = await api.patch("/api/auth/me", {
        firstname: profile.firstname.trim(),
        lastname: profile.lastname.trim(),
        phoneNumber: profile.phone.trim(),
        whatsappNumber: profile.whatsapp.trim(),
      });

      const updatedUser = response.data.user;

      setProfile((previous) => ({
        ...previous,
        firstname: updatedUser.firstname ?? previous.firstname,
        lastname: updatedUser.lastname ?? previous.lastname,
        phone: updatedUser.phoneNumber ?? "",
        whatsapp: updatedUser.whatsappNumber ?? "",
      }));

      Alert.alert(
        "Profile updated",
        response.data.message || "Your profile was updated successfully."
      );
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        Alert.alert(
          "Update failed",
          error.response?.data?.message ||
            "Failed to update your profile. Please try again."
        );
      } else {
        Alert.alert(
          "Error",
          "An unexpected error occurred. Please try again."
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSave = () => {
    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      Alert.alert(
        "Missing information",
        "Please complete all password fields."
      );
      return;
    }

    if (passwords.newPassword.length < 8) {
      Alert.alert(
        "Invalid password",
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      Alert.alert(
        "Passwords do not match",
        "Please make sure your new passwords match."
      );
      return;
    }

    Alert.alert(
      "Password update unavailable",
      "The password update API has not been connected yet."
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete account",
      "Are you sure you want to permanently delete your account? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete account",
          style: "destructive",
          onPress: confirmDeleteAccount,
        },
      ]
    );
  };

  const confirmDeleteAccount = async () => {
    setIsDeleting(true);

    try {
      await api.delete("/auth/me");

      await logout();

      router.replace("/login" as Href);
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        Alert.alert(
          "Deletion failed",
          error.response?.data?.message ||
            "Failed to delete your account."
        );
      } else {
        Alert.alert(
          "Error",
          "An unexpected error occurred. Please try again."
        );
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const navigation: {
    id: SettingsTab;
    label: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    {
      id: "profile",
      label: "Personal information",
      description: "Your personal and contact details",
      icon: "person-outline",
    },
    {
      id: "security",
      label: "Password & security",
      description: "Keep your account secure",
      icon: "shield-checkmark-outline",
    },
    {
      id: "account",
      label: "Account management",
      description: "Manage your account",
      icon: "settings-outline",
    },
  ];

  const renderInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    icon,
    editable = true,
    keyboardType = "default",
  }: {
    label: string;
    value: string;
    onChangeText?: (value: string) => void;
    placeholder?: string;
    icon?: keyof typeof Ionicons.glyphMap;
    editable?: boolean;
    keyboardType?: "default" | "email-address" | "phone-pad";
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View
        style={[
          styles.inputContainer,
          !editable && styles.disabledInput,
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={19}
            color="#94A3B8"
            style={styles.inputIcon}
          />
        )}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          editable={editable}
          keyboardType={keyboardType}
          autoCapitalize="none"
          style={[
            styles.input,
            icon ? styles.inputWithIcon : undefined,
          ]}
        />
      </View>
    </View>
  );

  const renderPasswordInput = ({
    label,
    value,
    onChangeText,
    visible,
    onToggleVisibility,
  }: {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    visible: boolean;
    onToggleVisibility: () => void;
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View style={styles.inputContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={19}
          color="#94A3B8"
          style={styles.inputIcon}
        />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          placeholderTextColor="#94A3B8"
          secureTextEntry={!visible}
          autoCapitalize="none"
          style={[styles.input, styles.inputWithIcon, styles.passwordInput]}
        />

        <Pressable
          onPress={onToggleVisibility}
          style={styles.visibilityButton}
          hitSlop={8}
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={20}
            color="#64748B"
          />
        </Pressable>
      </View>
    </View>
  );

  const renderProfileTab = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Personal information</Text>
        <Text style={styles.sectionDescription}>
          Keep your contact information accurate so prospective tenants can
          reach you.
        </Text>
      </View>

      <View style={styles.sectionBody}>
        <View style={styles.profileDetails}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{getInitials()}</Text>
          </View>

          <View style={styles.profileDetailsText}>
            <Text style={styles.profileDetailsTitle}>Profile details</Text>
            <Text style={styles.profileDetailsDescription}>
              Your personal identity on GreenSpringHomes.
            </Text>
          </View>
        </View>

        {renderInput({
          label: "First name",
          value: profile.firstname,
          onChangeText: (value) =>
            updateProfileField("firstname", value),
          placeholder: "Enter your first name",
        })}

        {renderInput({
          label: "Last name",
          value: profile.lastname,
          onChangeText: (value) =>
            updateProfileField("lastname", value),
          placeholder: "Enter your last name",
        })}

        {renderInput({
          label: "Email address",
          value: profile.email,
          icon: "mail-outline",
          editable: false,
          keyboardType: "email-address",
        })}

        {renderInput({
          label: "Phone number",
          value: profile.phone,
          onChangeText: (value) =>
            updateProfileField("phone", value),
          placeholder: "+234...",
          icon: "call-outline",
          keyboardType: "phone-pad",
        })}

        {renderInput({
          label: "WhatsApp number",
          value: profile.whatsapp,
          onChangeText: (value) =>
            updateProfileField("whatsapp", value),
          placeholder: "+234...",
          icon: "logo-whatsapp",
          keyboardType: "phone-pad",
        })}
      </View>

      <View style={styles.sectionFooter}>
        <Pressable
          onPress={handleProfileSave}
          disabled={isSaving}
          style={[
            styles.primaryButton,
            isSaving && styles.disabledButton,
          ]}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Ionicons name="save-outline" size={19} color="#FFFFFF" />
          )}

          <Text style={styles.primaryButtonText}>
            {isSaving ? "Saving..." : "Save changes"}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  const renderSecurityTab = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Password & security</Text>
        <Text style={styles.sectionDescription}>
          Protect your GreenSpringHomes account.
        </Text>
      </View>

      <View style={styles.sectionBody}>
        {renderPasswordInput({
          label: "Current password",
          value: passwords.currentPassword,
          onChangeText: (value) =>
            updatePasswordField("currentPassword", value),
          visible: showCurrentPassword,
          onToggleVisibility: () =>
            setShowCurrentPassword((previous) => !previous),
        })}

        {renderPasswordInput({
          label: "New password",
          value: passwords.newPassword,
          onChangeText: (value) =>
            updatePasswordField("newPassword", value),
          visible: showNewPassword,
          onToggleVisibility: () =>
            setShowNewPassword((previous) => !previous),
        })}

        {renderInput({
          label: "Confirm new password",
          value: passwords.confirmPassword,
          onChangeText: (value) =>
            updatePasswordField("confirmPassword", value),
          placeholder: "Confirm your new password",
        })}

        <Text style={styles.passwordHint}>
          Your new password must contain at least 8 characters.
        </Text>
      </View>

      <View style={styles.sectionFooter}>
        <Pressable
          onPress={handlePasswordSave}
          style={styles.primaryButton}
        >
          <Ionicons
            name="lock-closed-outline"
            size={19}
            color="#FFFFFF"
          />
          <Text style={styles.primaryButtonText}>
            Update password
          </Text>
        </Pressable>
      </View>
    </View>
  );

  const renderAccountTab = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Account management</Text>
        <Text style={styles.sectionDescription}>
          Manage your GreenSpringHomes account.
        </Text>
      </View>

      <View style={styles.sectionBody}>
        <View style={styles.dangerCard}>
          <View style={styles.dangerIconContainer}>
            <Ionicons
              name="trash-outline"
              size={23}
              color="#E11D48"
            />
          </View>

          <View style={styles.dangerContent}>
            <Text style={styles.dangerTitle}>Delete account</Text>

            <Text style={styles.dangerDescription}>
              Permanently request deletion of your account and associated
              personal data, subject to applicable retention requirements.
            </Text>

            <Pressable
              onPress={handleDeleteAccount}
              disabled={isDeleting}
              style={[
                styles.deleteButton,
                isDeleting && styles.disabledButton,
              ]}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="#E11D48" />
              ) : (
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color="#E11D48"
                />
              )}

              <Text style={styles.deleteButtonText}>
                {isDeleting ? "Deleting..." : "Delete account"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.heading}>
            <Text style={styles.pageTitle}>Settings</Text>
            <Text style={styles.pageDescription}>
              Manage your property owner account and preferences.
            </Text>
          </View>

          <View style={styles.settingsLayout}>
            <View style={styles.sidebar}>
              <View style={styles.sidebarProfile}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{getInitials()}</Text>
                </View>

                <View style={styles.sidebarProfileInfo}>
                  <Text style={styles.sidebarName} numberOfLines={1}>
                    {[profile.firstname, profile.lastname]
                      .filter(Boolean)
                      .join(" ") || "Your account"}
                  </Text>

                  <Text style={styles.sidebarEmail} numberOfLines={1}>
                    {profile.email || "Property owner"}
                  </Text>
                </View>
              </View>

              <View style={styles.navigation}>
                {navigation.map((item) => {
                  const isActive = activeTab === item.id;

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setActiveTab(item.id)}
                      style={[
                        styles.navigationItem,
                        isActive && styles.navigationItemActive,
                      ]}
                    >
                      <View
                        style={[
                          styles.navigationIcon,
                          isActive && styles.navigationIconActive,
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={20}
                          color={isActive ? "#047857" : "#64748B"}
                        />
                      </View>

                      <View style={styles.navigationText}>
                        <Text
                          style={[
                            styles.navigationLabel,
                            isActive && styles.navigationLabelActive,
                          ]}
                        >
                          {item.label}
                        </Text>

                        <Text style={styles.navigationDescription}>
                          {item.description}
                        </Text>
                      </View>

                      <Ionicons
                        name="chevron-forward"
                        size={17}
                        color="#94A3B8"
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.mainContent}>
              {activeTab === "profile" && renderProfileTab()}
              {activeTab === "security" && renderSecurityTab()}
              {activeTab === "account" && renderAccountTab()}

              <View style={styles.footer}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color="#059669"
                />
                <Text style={styles.footerText}>GreenSpringHomes</Text>
                <Text style={styles.footerDot}>·</Text>
                <Text style={styles.footerText}>
                  Property owner settings
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default OwnerSettings;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F9F8",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 25,
    paddingBottom: 40,
  },
  container: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
  },
  heading: {
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 27,
    fontWeight: "800",
    color: "#0F172A",
  },
  pageDescription: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 7,
    lineHeight: 21,
  },
  settingsLayout: {
    gap: 20,
  },
  sidebar: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    overflow: "hidden",
  },
  sidebarProfile: {
    flexDirection: "row",
    alignItems: "center",
    padding: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#065F46",
    fontSize: 16,
    fontWeight: "800",
  },
  sidebarProfileInfo: {
    flex: 1,
  },
  sidebarName: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "700",
  },
  sidebarEmail: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 5,
  },
  navigation: {
    padding: 10,
    gap: 5,
  },
  navigationItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    borderRadius: 12,
    gap: 10,
  },
  navigationItemActive: {
    backgroundColor: "#ECFDF5",
  },
  navigationIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  navigationIconActive: {
    backgroundColor: "#FFFFFF",
  },
  navigationText: {
    flex: 1,
  },
  navigationLabel: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "700",
  },
  navigationLabelActive: {
    color: "#047857",
  },
  navigationDescription: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },
  mainContent: {
    gap: 15,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    overflow: "hidden",
  },
  sectionHeader: {
    padding: 19,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  sectionTitle: {
    color: "#0F172A",
    fontSize: 18,
    fontWeight: "800",
  },
  sectionDescription: {
    color: "#64748B",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  sectionBody: {
    padding: 19,
    gap: 19,
  },
  profileDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 5,
  },
  avatarLarge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLargeText: {
    color: "#065F46",
    fontSize: 23,
    fontWeight: "800",
  },
  profileDetailsText: {
    flex: 1,
  },
  profileDetailsTitle: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "700",
  },
  profileDetailsDescription: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
  },
  inputContainer: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
  },
  disabledInput: {
    backgroundColor: "#F8FAFC",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    minHeight: 47,
    color: "#1E293B",
    fontSize: 14,
    paddingVertical: 10,
  },
  inputWithIcon: {
    paddingLeft: 0,
  },
  passwordInput: {
    paddingRight: 5,
  },
  visibilityButton: {
    padding: 7,
  },
  passwordHint: {
    color: "#94A3B8",
    fontSize: 12,
    lineHeight: 18,
    marginTop: -7,
  },
  sectionFooter: {
    paddingHorizontal: 19,
    paddingVertical: 15,
    backgroundColor: "#F8FAFC",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    alignItems: "flex-end",
  },
  primaryButton: {
    minHeight: 47,
    backgroundColor: "#047857",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.6,
  },
  dangerCard: {
    borderWidth: 1,
    borderColor: "#FECDD3",
    borderRadius: 13,
    padding: 15,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
  },
  dangerIconContainer: {
    width: 43,
    height: 43,
    borderRadius: 11,
    backgroundColor: "#FFF1F2",
    alignItems: "center",
    justifyContent: "center",
  },
  dangerContent: {
    flex: 1,
  },
  dangerTitle: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "700",
  },
  dangerDescription: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },
  deleteButton: {
    alignSelf: "flex-start",
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#FECDD3",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  deleteButtonText: {
    color: "#E11D48",
    fontSize: 12,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    paddingVertical: 10,
  },
  footerText: {
    color: "#94A3B8",
    fontSize: 11,
  },
  footerDot: {
    color: "#CBD5E1",
  },
});