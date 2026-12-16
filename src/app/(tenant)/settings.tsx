import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, } from "react-native";
import { UserRound, ShieldCheck, Bell, Settings2, Save, LockKeyhole, Mail, Phone, Eye, EyeOff, CheckCircle2, ChevronRight, LogOut, Trash2, } from "lucide-react-native";
import { useRouter } from "expo-router";
import axios from "axios";
import { useAuth } from "../../context/use-auth";
import api from "../../services/api";

type SettingsTab = "profile" | "security" | "notifications" | "account";

interface ProfileForm {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

interface NotificationPreferences {
  emailUpdates: boolean;
  propertyAlerts: boolean;
  inspectionReminders: boolean;
  promotionalEmails: boolean;
}

const notificationItems: {
  key: keyof NotificationPreferences;
  title: string;
  description: string;
}[] = [
  {
    key: "emailUpdates",
    title: "Account updates",
    description:
      "Important information about your account and activity.",
  },
  {
    key: "propertyAlerts",
    title: "Property alerts",
    description:
      "Updates about properties that match your interests.",
  },
  {
    key: "inspectionReminders",
    title: "Inspection reminders",
    description:
      "Reminders about upcoming property inspections.",
  },
  {
    key: "promotionalEmails",
    title: "News and promotions",
    description:
      "Property news, platform announcements, and offers.",
  },
];

const Settings = () => {
  const { currentUser, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  const [profile, setProfile] = useState<ProfileForm>({
    firstname: currentUser?.firstname ?? "",
    lastname: currentUser?.lastname ?? "",
    email: currentUser?.email ?? "",
    phone: currentUser?.phoneNumber ?? "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifications, setNotifications] =
    useState<NotificationPreferences>({
      emailUpdates: true,
      propertyAlerts: true,
      inspectionReminders: true,
      promotionalEmails: false,
    });

  // Keep profile information synchronized with the authenticated user.
  useEffect(() => {
    setProfile({
      firstname: currentUser?.firstname ?? "",
      lastname: currentUser?.lastname ?? "",
      email: currentUser?.email ?? "",
      phone: currentUser?.phoneNumber ?? "",
    });
  }, [currentUser]);

  const navigation = [
    {
      id: "profile" as const,
      label: "Personal information",
      description: "Your name and contact details",
      icon: UserRound,
    },
    {
      id: "security" as const,
      label: "Password & security",
      description: "Keep your account secure",
      icon: ShieldCheck,
    },
    {
      id: "notifications" as const,
      label: "Notifications",
      description: "Manage your preferences",
      icon: Bell,
    },
    {
      id: "account" as const,
      label: "Account management",
      description: "Manage your account",
      icon: Settings2,
    },
  ];

  const updateProfileField = (
    field: keyof ProfileForm,
    value: string
  ) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSaveMessage("");
  };

  const showMessage = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setSaveMessage(message);
    setMessageType(type);
  };

  const getInitials = () => {
    const initials = `${profile.firstname.trim().charAt(0)}${profile.lastname
      .trim()
      .charAt(0)}`.toUpperCase();

    return initials || "GS";
  };

  const handleProfileSave = async () => {
    setSaveMessage("");

    if (!profile.firstname.trim() || !profile.lastname.trim()) {
      showMessage(
        "First name and last name are required.",
        "error"
      );
      return;
    }

    if (isSaving) return;

    setIsSaving(true);

    try {
      const response = await api.patch("/api/auth/me", {
        firstname: profile.firstname.trim(),
        lastname: profile.lastname.trim(),
        phoneNumber: profile.phone.trim(),
      });

      const updatedUser = response.data.user;

      setProfile((previous) => ({
        ...previous,
        firstname: updatedUser.firstname ?? previous.firstname,
        lastname: updatedUser.lastname ?? previous.lastname,
        phone: updatedUser.phoneNumber ?? "",
      }));

      showMessage(
        response.data.message || "Profile updated successfully."
      );
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        showMessage(
          error.response?.data?.message ||
            "Failed to update your profile.",
          "error"
        );
      } else {
        showMessage("An unexpected error occurred.", "error");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSave = () => {
    setSaveMessage("");

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      showMessage("Please complete all password fields.", "error");
      return;
    }

    if (passwords.newPassword.length < 8) {
      showMessage(
        "Your new password must contain at least 8 characters.",
        "error"
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      showMessage("Your new passwords do not match.", "error");
      return;
    }

    showMessage(
      "Password API is not connected yet. Your password has not been changed.",
      "error"
    );
  };

  const toggleNotification = (
    key: keyof NotificationPreferences,
    value: boolean
  ) => {
    setNotifications((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleNotificationSave = () => {
    showMessage(
      "Notification preferences are not connected to persistent storage yet.",
      "error"
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete account",
      "Are you sure you want to delete your GreenSpringHomes account? This action may permanently remove your account and associated data.",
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
    try {
      await api.delete("/auth/me");

      await logout();

      // Change this route if your Expo login route is different.
      router.replace("/login" as never);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        Alert.alert(
          "Deletion failed",
          error.response?.data?.message ||
            "Failed to delete your account."
        );
      } else {
        Alert.alert(
          "Error",
          "An unexpected error occurred."
        );
      }
    }
  };

  const changeTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    setSaveMessage("");
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    options?: {
      placeholder?: string;
      keyboardType?: "default" | "email-address" | "phone-pad";
      editable?: boolean;
      secureTextEntry?: boolean;
      multiline?: boolean;
    }
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          options?.editable === false && styles.disabledInput,
          options?.multiline && styles.multilineInput,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={options?.placeholder ?? ""}
        placeholderTextColor="#94A3B8"
        keyboardType={options?.keyboardType ?? "default"}
        editable={options?.editable !== false}
        secureTextEntry={options?.secureTextEntry}
        multiline={options?.multiline}
        textAlignVertical={
          options?.multiline ? "top" : "center"
        }
        autoCapitalize="none"
      />
    </View>
  );

  const renderPasswordInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    visible: boolean,
    toggleVisibility: () => void,
    placeholder: string
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View style={styles.passwordInputContainer}>
        <TextInput
          style={styles.passwordInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          secureTextEntry={!visible}
          autoCapitalize="none"
        />

        <Pressable
          onPress={toggleVisibility}
          style={styles.passwordToggle}
          accessibilityRole="button"
          accessibilityLabel={
            visible ? "Hide password" : "Show password"
          }
        >
          {visible ? (
            <EyeOff size={19} color="#64748B" />
          ) : (
            <Eye size={19} color="#64748B" />
          )}
        </Pressable>
      </View>
    </View>
  );

  const renderProfile = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Personal information
        </Text>
        <Text style={styles.sectionDescription}>
          Keep your contact details accurate so property owners can
          reach you about your enquiries.
        </Text>
      </View>

      <View style={styles.sectionBody}>
        <View style={styles.profileDetails}>
          <View style={styles.largeAvatar}>
            <Text style={styles.largeAvatarText}>
              {getInitials()}
            </Text>
          </View>

          <View style={styles.profileDetailsText}>
            <Text style={styles.profileDetailsTitle}>
              Profile details
            </Text>
            <Text style={styles.profileDetailsDescription}>
              Update the information associated with your account.
            </Text>
            <Text style={styles.profilePhotoNote}>
              Profile photo uploads can be connected separately.
            </Text>
          </View>
        </View>

        {renderInput(
          "First name",
          profile.firstname,
          (value) => updateProfileField("firstname", value),
          { placeholder: "Enter your first name" }
        )}

        {renderInput(
          "Last name",
          profile.lastname,
          (value) => updateProfileField("lastname", value),
          { placeholder: "Enter your last name" }
        )}

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email address</Text>
          <View style={styles.iconInputContainer}>
            <Mail size={18} color="#94A3B8" />
            <TextInput
              style={styles.iconInput}
              value={profile.email}
              editable={false}
              keyboardType="email-address"
              placeholder="Email address"
              placeholderTextColor="#94A3B8"
            />
          </View>
          <Text style={styles.helperText}>
            Email changes should use your verified email-change workflow.
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Phone number</Text>
          <View style={styles.iconInputContainer}>
            <Phone size={18} color="#94A3B8" />
            <TextInput
              style={styles.iconInput}
              value={profile.phone}
              onChangeText={(value) =>
                updateProfileField("phone", value)
              }
              keyboardType="phone-pad"
              placeholder="+234..."
              placeholderTextColor="#94A3B8"
            />
          </View>
        </View>
      </View>

      <View style={styles.sectionFooter}>
        <Text style={styles.footerHint}>
          Keep your information accurate and up to date.
        </Text>

        <Pressable
          style={[
            styles.primaryButton,
            isSaving && styles.disabledButton,
          ]}
          onPress={handleProfileSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Save size={17} color="#FFFFFF" />
          )}
          <Text style={styles.primaryButtonText}>
            {isSaving ? "Saving..." : "Save changes"}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  const renderSecurity = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.headingWithIcon}>
          <View style={styles.headingIcon}>
            <ShieldCheck size={22} color="#047857" />
          </View>

          <View style={styles.headingText}>
            <Text style={styles.sectionTitle}>
              Password & security
            </Text>
            <Text style={styles.sectionDescription}>
              Protect your GreenSpringHomes account.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionBody}>
        {renderPasswordInput(
          "Current password",
          passwords.currentPassword,
          (value) =>
            setPasswords((current) => ({
              ...current,
              currentPassword: value,
            })),
          showCurrentPassword,
          () => setShowCurrentPassword((current) => !current),
          "Enter current password"
        )}

        {renderPasswordInput(
          "New password",
          passwords.newPassword,
          (value) =>
            setPasswords((current) => ({
              ...current,
              newPassword: value,
            })),
          showNewPassword,
          () => setShowNewPassword((current) => !current),
          "At least 8 characters"
        )}

        {renderInput(
          "Confirm new password",
          passwords.confirmPassword,
          (value) =>
            setPasswords((current) => ({
              ...current,
              confirmPassword: value,
            })),
          { placeholder: "Re-enter your new password" }
        )}

        <View style={styles.securityNotice}>
          <LockKeyhole size={20} color="#047857" />
          <View style={styles.securityNoticeContent}>
            <Text style={styles.securityNoticeTitle}>
              Keep your account secure
            </Text>
            <Text style={styles.securityNoticeText}>
              Use a unique password and never share your login details
              with another person.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionFooterRight}>
        <Pressable
          style={styles.primaryButton}
          onPress={handlePasswordSave}
        >
          <LockKeyhole size={17} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            Update password
          </Text>
        </Pressable>
      </View>
    </View>
  );

  const renderNotifications = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Notification preferences
        </Text>
        <Text style={styles.sectionDescription}>
          Choose which updates you'd like to receive.
        </Text>
      </View>

      <View style={styles.sectionBody}>
        {notificationItems.map((item) => (
          <View key={item.key} style={styles.notificationRow}>
            <View style={styles.notificationText}>
              <Text style={styles.notificationTitle}>
                {item.title}
              </Text>
              <Text style={styles.notificationDescription}>
                {item.description}
              </Text>
            </View>

            <Switch
              value={notifications[item.key]}
              onValueChange={(value) =>
                toggleNotification(item.key, value)
              }
              trackColor={{
                false: "#CBD5E1",
                true: "#047857",
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
      </View>

      <View style={styles.sectionFooter}>
        <Text style={styles.footerHint}>
          Preferences currently apply to this page only.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={handleNotificationSave}
        >
          <Save size={17} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            Save preferences
          </Text>
        </Pressable>
      </View>
    </View>
  );

  const renderAccount = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Account management
        </Text>
        <Text style={styles.sectionDescription}>
          Manage your GreenSpringHomes account and access.
        </Text>
      </View>

      <View style={styles.sectionBody}>
        <View style={styles.dangerCard}>
          <View style={styles.dangerIcon}>
            <Trash2 size={21} color="#E11D48" />
          </View>

          <View style={styles.dangerContent}>
            <Text style={styles.dangerTitle}>
              Delete account
            </Text>
            <Text style={styles.dangerDescription}>
              Permanently request deletion of your account and
              associated personal data, subject to applicable
              retention requirements.
            </Text>

            <Pressable
              style={styles.deleteButton}
              onPress={handleDeleteAccount}
            >
              <Trash2 size={16} color="#E11D48" />
              <Text style={styles.deleteButtonText}>
                Delete account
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
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.pageTitle}>Settings</Text>

          <View style={styles.layout}>
            {/* Settings navigation */}
            <View style={styles.sidebar}>
              <View style={styles.sidebarProfile}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {getInitials()}
                  </Text>
                </View>

                <View style={styles.sidebarProfileText}>
                  <Text
                    style={styles.sidebarName}
                    numberOfLines={1}
                  >
                    {[profile.firstname, profile.lastname]
                      .filter(Boolean)
                      .join(" ") || "Your account"}
                  </Text>

                  <Text
                    style={styles.sidebarEmail}
                    numberOfLines={1}
                  >
                    {profile.email || "Tenant account"}
                  </Text>
                </View>
              </View>

              <View style={styles.navigation}>
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => changeTab(item.id)}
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
                        <Icon
                          size={19}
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

                      <ChevronRight
                        size={17}
                        color={isActive ? "#047857" : "#CBD5E1"}
                      />
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.sidebarDivider} />

              <Pressable
                style={styles.accountActions}
                onPress={() => changeTab("account")}
              >
                <LogOut size={18} color="#64748B" />
                <Text style={styles.accountActionsText}>
                  Account actions
                </Text>
              </Pressable>
            </View>

            {/* Settings content */}
            <View style={styles.content}>
              {saveMessage ? (
                <View
                  style={[
                    styles.messageBox,
                    messageType === "error"
                      ? styles.errorMessage
                      : styles.successMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      messageType === "error"
                        ? styles.errorMessageText
                        : styles.successMessageText,
                    ]}
                  >
                    {saveMessage}
                  </Text>
                </View>
              ) : null}

              {activeTab === "profile" && renderProfile()}
              {activeTab === "security" && renderSecurity()}
              {activeTab === "notifications" && renderNotifications()}
              {activeTab === "account" && renderAccount()}

              <View style={styles.bottomFooter}>
                <CheckCircle2 size={15} color="#059669" />
                <Text style={styles.bottomFooterText}>
                  GreenSpringHomes
                </Text>
                <Text style={styles.footerDot}>·</Text>
                <Text style={styles.bottomFooterText}>
                  Account settings
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Settings;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F9F8",
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  container: {
    width: "100%",
    maxWidth: 900,
    alignSelf: "center",
  },
  pageTitle: {
    fontSize: 27,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 22,
  },
  layout: {
    gap: 20,
  },
  sidebar: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 17,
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
  sidebarProfileText: {
    flex: 1,
    minWidth: 0,
  },
  sidebarName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  sidebarEmail: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },
  navigation: {
    padding: 10,
    gap: 5,
  },
  navigationItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 12,
  },
  navigationItemActive: {
    backgroundColor: "#ECFDF5",
  },
  navigationIcon: {
    width: 37,
    height: 37,
    borderRadius: 10,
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
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
  },
  navigationLabelActive: {
    color: "#065F46",
  },
  navigationDescription: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 3,
  },
  sidebarDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
  },
  accountActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 17,
  },
  accountActionsText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
  },
  content: {
    gap: 17,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  sectionHeader: {
    padding: 19,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  sectionDescription: {
    color: "#64748B",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  sectionBody: {
    padding: 19,
    gap: 21,
  },
  profileDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  largeAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },
  largeAvatarText: {
    fontSize: 24,
    fontWeight: "800",
    color: "#065F46",
  },
  profileDetailsText: {
    flex: 1,
  },
  profileDetailsTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  profileDetailsDescription: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  profilePhotoNote: {
    color: "#94A3B8",
    fontSize: 11,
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
  input: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    paddingHorizontal: 14,
    color: "#1E293B",
    fontSize: 14,
    backgroundColor: "#FFFFFF",
  },
  disabledInput: {
    backgroundColor: "#F8FAFC",
    color: "#64748B",
  },
  multilineInput: {
    minHeight: 100,
    paddingTop: 12,
  },
  iconInputContainer: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    paddingHorizontal: 13,
  },
  iconInput: {
    flex: 1,
    color: "#1E293B",
    fontSize: 14,
    paddingVertical: 12,
  },
  helperText: {
    fontSize: 11,
    lineHeight: 17,
    color: "#94A3B8",
  },
  sectionFooter: {
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#F8FAFC",
    padding: 17,
    gap: 13,
  },
  sectionFooterRight: {
    alignItems: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#F8FAFC",
    padding: 17,
  },
  footerHint: {
    fontSize: 11,
    lineHeight: 17,
    color: "#94A3B8",
  },
  primaryButton: {
    minHeight: 47,
    backgroundColor: "#047857",
    borderRadius: 11,
    paddingHorizontal: 17,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    alignSelf: "flex-start",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.6,
  },
  passwordInputContainer: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 13,
  },
  passwordInput: {
    flex: 1,
    color: "#1E293B",
    fontSize: 14,
    paddingVertical: 12,
  },
  passwordToggle: {
    padding: 12,
  },
  securityNotice: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#D1FAE5",
    borderRadius: 12,
    padding: 15,
  },
  securityNoticeContent: {
    flex: 1,
  },
  securityNoticeTitle: {
    color: "#064E3B",
    fontSize: 13,
    fontWeight: "700",
  },
  securityNoticeText: {
    color: "#047857",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  notificationText: {
    flex: 1,
  },
  notificationTitle: {
    color: "#1E293B",
    fontSize: 14,
    fontWeight: "700",
  },
  notificationDescription: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  headingWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headingIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  headingText: {
    flex: 1,
  },
  dangerCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
    borderWidth: 1,
    borderColor: "#FECDD3",
    borderRadius: 13,
    padding: 15,
  },
  dangerIcon: {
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
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  dangerDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: "#64748B",
    marginTop: 6,
  },
  deleteButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#FECDD3",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginTop: 15,
  },
  deleteButtonText: {
    color: "#E11D48",
    fontSize: 12,
    fontWeight: "700",
  },
  messageBox: {
    borderRadius: 11,
    padding: 13,
    borderWidth: 1,
  },
  successMessage: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },
  errorMessage: {
    backgroundColor: "#FFF7ED",
    borderColor: "#FED7AA",
  },
  messageText: {
    fontSize: 12,
    lineHeight: 19,
  },
  successMessageText: {
    color: "#065F46",
  },
  errorMessageText: {
    color: "#9A3412",
  },
  bottomFooter: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    paddingVertical: 10,
  },
  bottomFooterText: {
    color: "#94A3B8",
    fontSize: 11,
  },
  footerDot: {
    color: "#CBD5E1",
  },
});
