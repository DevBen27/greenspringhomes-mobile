import { useState } from "react";
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput, View, } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { router } from "expo-router";
import api from "@/services/api";
import { useAuth } from "@/context/use-auth";

const SERVICE_CATEGORIES = [
  {
    name: "Building, Construction & Engineering",
    skills: [
      "Building contractors", "Civil engineers", "Structural engineers",
      "Architects", "Quantity surveyors", "Building technicians",
      "Welders", "Tilers", "Roofers", "POP installers",
      "Aluminium fabricators",
    ],
  },
  {
    name: "Home Repairs & Maintenance",
    skills: [
      "Plumbers", "Electricians", "AC installation and repair technicians",
      "Generator technicians", "Painters", "Carpenters", "Locksmiths",
      "CCTV installers", "Solar system installers", "Pest control professionals",
    ],
  },
  {
    name: "Interior Design & Decoration",
    skills: [
      "Interior designers", "Furniture makers", "Upholsterers",
      "Curtain and blinds installers", "Wallpaper installers",
      "Home decorators", "Lighting specialists", "Kitchen designers",
      "Space planners",
    ],
  },
  {
    name: "Cleaning & Facility Management",
    skills: [
      "Residential cleaners", "Office cleaners", "Post-construction cleaners",
      "Fumigation services", "Waste management companies", "Facility managers",
      "Swimming pool maintenance", "Gardening and landscaping",
    ],
  },
  {
    name: "Creative, Media & Entertainment",
    skills: [
      "Video editors", "Videographers", "Photographers", "Graphic designers",
      "Animators", "Motion graphics designers", "Content creators",
      "Drone operators", "Scriptwriters", "Voice-over artists",
    ],
  },
  {
    name: "Technology & Software",
    skills: [
      "Website developers", "Software programmers", "Mobile app developers",
      "UI/UX designers", "WordPress developers", "IT consultants",
      "Cybersecurity professionals", "Data analysts",
      "Computer repair technicians", "Network engineers",
    ],
  },
  {
    name: "Digital Marketing & Advertising",
    skills: [
      "Digital marketers", "Social media managers", "SEO specialists",
      "Facebook and Google Ads specialists", "Email marketers",
      "Brand strategists", "Copywriters", "Marketing consultants",
      "Public relations professionals",
    ],
  },
  {
    name: "Real Estate Professionals",
    skills: [
      "Real estate consultants", "Property valuers", "Estate surveyors",
      "Property managers", "Real estate agents", "Property lawyers",
      "Land surveyors", "Property inspection professionals",
      "Mortgage consultants",
    ],
  },
  {
    name: "Legal & Professional Services",
    skills: [
      "Lawyers", "Legal consultants", "Accountants", "Tax consultants",
      "Business consultants", "Company registration consultants",
      "Insurance brokers", "Financial consultants",
    ],
  },
  {
    name: "Moving, Logistics & Transportation",
    skills: [
      "Moving companies", "Furniture movers", "Truck and van rentals",
      "Delivery services", "Logistics companies", "Relocation consultants",
      "Storage and warehousing providers",
    ],
  },
  {
    name: "Events & Hospitality",
    skills: [
      "Event planners", "Caterers", "Decorators", "Rental furniture providers",
      "Sound and lighting technicians", "DJs", "MCs",
      "Event photographers", "Short-let apartment managers",
      "Hospitality consultants",
    ],
  },
  {
    name: "Education & Training",
    skills: [
      "Private tutors", "Computer trainers", "Vocational instructors",
      "Real estate trainers", "Business coaches",
      "Professional development consultants", "Online course providers",
    ],
  },
  {
    name: "Security Services",
    skills: [
      "Security companies", "Private security personnel",
      "CCTV operators and installers", "Access control specialists",
      "Alarm system installers", "Security consultants",
    ],
  },
  {
    name: "Lifestyle & Personal Services",
    skills: [
      "Laundry and dry-cleaning services", "Professional gardeners",
      "Home care providers", "Personal chefs", "Personal fitness trainers",
      "Beauty professionals", "Pet care providers",
    ],
  },
  {
    name: "Business & Administrative Services",
    skills: [
      "Virtual assistants", "Data entry professionals",
      "Customer support specialists", "Business plan writers",
      "Recruitment agencies", "Human resource consultants",
      "Procurement consultants", "Office support services",
    ],
  },
] as const;

type PickerType = "category" | "service" | null;

type ApiErrorResponse = {
  message?: string;
};

export default function ServiceProviderOnboarding() {
  const { setCurrentUser } = useAuth();

  const [category, setCategory] = useState("");
  const [service, setService] = useState("");
  const [description, setDescription] = useState("");
  const [experience, setExperience] = useState("");
  const [location, setLocation] = useState("");

  const [image, setImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [contactVisibility, setContactVisibility] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pickerType, setPickerType] = useState<PickerType>(null);

  const availableSkills =
    SERVICE_CATEGORIES.find((item) => item.name === category)?.skills ?? [];

  // Open the phone's image library
  const handleImagePick = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow access to your photos to upload a profile image."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.length) return;

      const selectedImage = result.assets[0];

      if (
        selectedImage.type &&
        selectedImage.type !== "image"
      ) {
        setError("Please select a valid image.");
        return;
      }

      if (
        selectedImage.fileSize !== undefined &&
        selectedImage.fileSize > 5 * 1024 * 1024
      ) {
        setError("Image size must not exceed 5MB.");
        return;
      }

      setImage(selectedImage);
      setError("");
    } catch {
      setError("Unable to select image. Please try again.");
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setService("");
    setPickerType(null);
  };

  const normalizePhone = (value: string) =>
    value.replace(/[\s-]/g, "");

  const handleSubmit = async () => {
    setError("");

    if (
      !category ||
      !service ||
      !description.trim() ||
      experience === "" ||
      !location.trim() ||
      !phoneNumber.trim() ||
      !whatsappNumber.trim() ||
      !image
    ) {
      setError("Please fill in all fields and upload an image.");
      return;
    }

    const normalizedPhone = normalizePhone(phoneNumber);
    const normalizedWhatsApp = normalizePhone(whatsappNumber);

    if (!/^\+?[0-9]{10,15}$/.test(normalizedPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (!/^\+?[0-9]{10,15}$/.test(normalizedWhatsApp)) {
      setError("Please enter a valid WhatsApp number.");
      return;
    }

    if (
      !Number.isFinite(Number(experience)) ||
      Number(experience) < 0
    ) {
      setError("Please enter a valid experience value.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      const fileName =
        image.fileName ||
        image.uri.split("/").pop() ||
        `service-provider-${Date.now()}.jpg`;

      const mimeType = image.mimeType || "image/jpeg";

      // React Native file object
      formData.append(
        "image",
        {
          uri: image.uri,
          name: fileName,
          type: mimeType,
        } as unknown as Blob
      );

      formData.append("description", description.trim());
      formData.append("experience", experience);
      formData.append("location", location.trim());
      formData.append("phoneNumber", normalizedPhone);
      formData.append("whatsappNumber", normalizedWhatsApp);
      formData.append("contactVisibility", String(contactVisibility));
      formData.append("category", category.trim());
      formData.append("service", service.trim());

      await api.post(
        "/api/onboarding/service-provider",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const response = await api.get("/api/auth/me");

      setCurrentUser(response.data.user);

      router.replace("/service-provider/" as never);
    } catch (error: unknown) {
      console.error("Service provider onboarding error:", error);

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        setError(
          error.response?.data?.message ||
            "Something went wrong while completing onboarding."
        );
      } else {
        setError(
          "Something went wrong while completing onboarding."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const pickerOptions =
    pickerType === "category"
      ? SERVICE_CATEGORIES.map((item) => item.name)
      : pickerType === "service"
        ? [...availableSkills]
        : [];

  const pickerTitle =
    pickerType === "category"
      ? "Select service category"
      : "Select professional skill";

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                Complete your profile
              </Text>

              <Text style={styles.subtitle}>
                Tell us about the professional service you provide
                so customers can find and contact you.
              </Text>
            </View>

            {/* Form card */}
            <View style={styles.card}>
              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={19}
                    color="#DC2626"
                  />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {/* Profile Image */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  Profile / Business Image
                </Text>

                <View style={styles.imageRow}>
                  <View style={styles.imageContainer}>
                    {image ? (
                      <Image
                        source={{ uri: image.uri }}
                        style={styles.previewImage}
                      />
                    ) : (
                      <Ionicons
                        name="camera-outline"
                        size={34}
                        color="#9CA3AF"
                      />
                    )}

                    {image && (
                      <Pressable
                        onPress={removeImage}
                        style={styles.removeImageButton}
                      >
                        <Ionicons
                          name="close"
                          size={16}
                          color="#DC2626"
                        />
                      </Pressable>
                    )}
                  </View>

                  <View style={styles.imageActions}>
                    <Pressable
                      onPress={handleImagePick}
                      style={styles.uploadButton}
                    >
                      <Ionicons
                        name="cloud-upload-outline"
                        size={17}
                        color="#176B3A"
                      />
                      <Text style={styles.uploadButtonText}>
                        {image ? "Change image" : "Upload image"}
                      </Text>
                    </Pressable>

                    <Text style={styles.helperText}>
                      JPG, PNG or WebP. Maximum size: 5MB.
                    </Text>
                  </View>
                </View>
              </View>

              {/* Category */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  Service category
                </Text>

                <Pressable
                  style={styles.selectButton}
                  onPress={() => setPickerType("category")}
                >
                  <Text
                    style={[
                      styles.selectText,
                      !category && styles.placeholderText,
                    ]}
                  >
                    {category || "Select a service category"}
                  </Text>

                  <Ionicons
                    name="chevron-down"
                    size={19}
                    color="#6B7280"
                  />
                </Pressable>

                <Text style={styles.helperText}>
                  Choose the category that best describes your
                  professional field.
                </Text>
              </View>

              {/* Professional Skill */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  Your professional skill
                </Text>

                <Pressable
                  style={[
                    styles.selectButton,
                    !category && styles.disabledInput,
                  ]}
                  disabled={!category}
                  onPress={() => setPickerType("service")}
                >
                  <Text
                    style={[
                      styles.selectText,
                      !service && styles.placeholderText,
                    ]}
                  >
                    {service ||
                      (category
                        ? "Select your professional skill"
                        : "Select a category first")}
                  </Text>

                  <Ionicons
                    name="chevron-down"
                    size={19}
                    color="#6B7280"
                  />
                </Pressable>

                <Text style={styles.helperText}>
                  Select the specific service you offer from the list.
                </Text>
              </View>

              {/* Description */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  Describe your service
                </Text>

                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Tell customers what you do and what they can expect..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  style={[styles.input, styles.textArea]}
                />
              </View>

              {/* Experience */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  Years of experience
                </Text>

                <TextInput
                  value={experience}
                  onChangeText={setExperience}
                  placeholder="e.g. 3"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>

              {/* Location */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Location</Text>

                <View style={styles.inputWithIcon}>
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color="#9CA3AF"
                  />

                  <TextInput
                    value={location}
                    onChangeText={setLocation}
                    placeholder="e.g. Ikeja, Lagos"
                    placeholderTextColor="#9CA3AF"
                    style={styles.iconInput}
                  />
                </View>
              </View>

              {/* Phone */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Phone number</Text>

                <View style={styles.inputWithIcon}>
                  <Ionicons
                    name="call-outline"
                    size={19}
                    color="#9CA3AF"
                  />

                  <TextInput
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    placeholder="e.g. 08012345678"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    style={styles.iconInput}
                  />
                </View>
              </View>

              {/* WhatsApp */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>WhatsApp number</Text>

                <View style={styles.inputWithIcon}>
                  <Ionicons
                    name="logo-whatsapp"
                    size={19}
                    color="#16A34A"
                  />

                  <TextInput
                    value={whatsappNumber}
                    onChangeText={setWhatsappNumber}
                    placeholder="e.g. 08012345678"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    style={styles.iconInput}
                  />
                </View>
              </View>

              {/* Contact visibility */}
              <View style={styles.visibilityCard}>
                <View style={styles.visibilityTextContainer}>
                  <Text style={styles.visibilityTitle}>
                    Allow customers to contact me
                  </Text>

                  <Text style={styles.visibilityDescription}>
                    When enabled, tenants can see your phone number
                    and WhatsApp number on your service provider profile.
                  </Text>
                </View>

                <Switch
                  value={contactVisibility}
                  onValueChange={setContactVisibility}
                  trackColor={{
                    false: "#D1D5DB",
                    true: "#86EFAC",
                  }}
                  thumbColor={
                    contactVisibility ? "#176B3A" : "#F9FAFB"
                  }
                />
              </View>

              {/* Submit */}
              <Pressable
                onPress={handleSubmit}
                disabled={loading}
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && !loading && styles.submitPressed,
                  loading && styles.submitDisabled,
                ]}
              >
                {loading ? (
                  <View style={styles.loadingContent}>
                    <ActivityIndicator
                      color="#FFFFFF"
                      size="small"
                    />
                    <Text style={styles.submitText}>
                      Completing profile...
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.submitText}>
                    Complete Profile
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Category / Skill selection modal */}
      <Modal
        visible={pickerType !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerType(null)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setPickerType(null)}
          />

          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {pickerTitle}
              </Text>

              <Pressable
                onPress={() => setPickerType(null)}
                style={styles.modalClose}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color="#374151"
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {pickerOptions.map((option) => {
                const selected =
                  pickerType === "category"
                    ? category === option
                    : service === option;

                return (
                  <Pressable
                    key={option}
                    style={[
                      styles.option,
                      selected && styles.selectedOption,
                    ]}
                    onPress={() => {
                      if (pickerType === "category") {
                        handleCategoryChange(option);
                      } else {
                        setService(option);
                        setPickerType(null);
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        selected && styles.selectedOptionText,
                      ]}
                    >
                      {option}
                    </Text>

                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#176B3A"
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 30,
  },

  container: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },

  header: {
    marginBottom: 25,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1F2937",
    letterSpacing: -0.6,
  },

  subtitle: {
    marginTop: 9,
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 21,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    padding: 20,
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 11,
    padding: 13,
    marginBottom: 22,
  },

  errorText: {
    flex: 1,
    color: "#DC2626",
    fontSize: 13,
    lineHeight: 19,
  },

  formGroup: {
    marginBottom: 23,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 10,
  },

  imageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },

  imageContainer: {
    width: 105,
    height: 105,
    borderRadius: 17,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },

  previewImage: {
    width: "100%",
    height: "100%",
    borderRadius: 15,
  },

  removeImageButton: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  imageActions: {
    flex: 1,
    alignItems: "flex-start",
  },

  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#E8F5EC",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },

  uploadButtonText: {
    color: "#176B3A",
    fontSize: 12,
    fontWeight: "700",
  },

  helperText: {
    color: "#9CA3AF",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },

  selectButton: {
    minHeight: 53,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: "#FFFFFF",
  },

  selectText: {
    flex: 1,
    color: "#374151",
    fontSize: 13,
  },

  placeholderText: {
    color: "#9CA3AF",
  },

  disabledInput: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
  },

  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  textArea: {
    minHeight: 125,
    paddingTop: 14,
  },

  inputWithIcon: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: "#FFFFFF",
  },

  iconInput: {
    flex: 1,
    height: 52,
    fontSize: 14,
    color: "#111827",
  },

  visibilityCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 13,
    padding: 14,
    marginBottom: 25,
  },

  visibilityTextContainer: {
    flex: 1,
  },

  visibilityTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },

  visibilityDescription: {
    fontSize: 11,
    color: "#6B7280",
    lineHeight: 17,
    marginTop: 5,
  },

  submitButton: {
    minHeight: 53,
    borderRadius: 12,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
  },

  submitPressed: {
    backgroundColor: "#15803D",
  },

  submitDisabled: {
    opacity: 0.6,
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  loadingContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  modalBackdrop: {
    ...StyleSheet.absoluteFill,
  },

  modalContent: {
    maxHeight: "75%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    marginBottom: 8,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#111827",
    flex: 1,
  },

  modalClose: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  option: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  selectedOption: {
    backgroundColor: "#F0FDF4",
  },

  optionText: {
    flex: 1,
    fontSize: 13,
    color: "#374151",
    lineHeight: 19,
  },

  selectedOptionText: {
    color: "#176B3A",
    fontWeight: "700",
  },
});
