import { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import axios from "axios";

import api from "@/services/api";

import BasicInformation from "@/components/property-owner/basic-information";
import ListingDetails from "@/components/property-owner/listing-details";
import Location from "@/components/property-owner/location";
import Images from "@/components/property-owner/images";

const MAX_IMAGES = 5;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

interface BackendValidationError {
  msg?: string;
}

interface ApiErrorResponse {
  message?: string;
  errors?: BackendValidationError[];
}

interface SelectedVideo {
  uri: string;
  name: string;
  mimeType: string;
  size: number;
}

const PropertyOwnerAdd = () => {
  // Basic information
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [propertyType, setPropertyType] = useState("");

  // Listing details
  const [listingType, setListingType] = useState("");
  const [price, setPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");

  // Location
  const [propertyState, setPropertyState] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");

  // Media
  const [images, setImages] = useState<
    ImagePicker.ImagePickerAsset[]
  >([]);
  const [video, setVideo] = useState<SelectedVideo | null>(null);

  // Form status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle property type changes
  const handlePropertyTypeChange = (value: string) => {
    setPropertyType(value);

    if (["land", "car", "other"].includes(value)) {
      setBedrooms("");
      setBathrooms("");
    }
  };

  // Handle image selection from the Images component
  const handleImageChange = (
    selectedImages: ImagePicker.ImagePickerAsset[]
  ) => {
    setImages((previousImages) =>
      [...previousImages, ...selectedImages].slice(0, MAX_IMAGES)
    );

    setError("");
  };

  // Remove an image
  const removeImage = (index: number) => {
    setImages((previousImages) =>
      previousImages.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  // Select property video
  const handleVideoChange = async () => {
    try {
      setError("");

      const result = await DocumentPicker.getDocumentAsync({
        type: ALLOWED_VIDEO_TYPES,
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const selectedVideo = result.assets[0];

      const fileName = selectedVideo.name.toLowerCase();

      const validExtension =
        fileName.endsWith(".mp4") ||
        fileName.endsWith(".webm") ||
        fileName.endsWith(".mov");

      const mimeType = selectedVideo.mimeType ?? "";

      if (
        !ALLOWED_VIDEO_TYPES.includes(mimeType) &&
        !validExtension
      ) {
        setError("Please select an MP4, WebM or MOV video.");
        return;
      }

      if (
        selectedVideo.size !== undefined &&
        selectedVideo.size > MAX_VIDEO_SIZE
      ) {
        setError("Video size cannot exceed 50MB.");
        return;
      }

      setVideo({
        uri: selectedVideo.uri,
        name: selectedVideo.name,
        mimeType:
          mimeType ||
          (fileName.endsWith(".webm")
            ? "video/webm"
            : fileName.endsWith(".mov")
              ? "video/quicktime"
              : "video/mp4"),
        size: selectedVideo.size ?? 0,
      });
    } catch (error: unknown) {
      console.error("Video selection error:", error);
      setError("Unable to select video. Please try again.");
    }
  };

  // Remove selected video
  const removeVideo = () => {
    setVideo(null);
  };

  // Navigate back to properties
  const goBack = () => {
    router.replace("/(property-owner)/owner-properties");
  };

  // Submit property
  const handleSubmit = async () => {
    if (loading) return;

    setError("");

    if (!images.length) {
      setError("Please upload at least one property image.");
      return;
    }

    if (video && video.size > MAX_VIDEO_SIZE) {
      setError("Video size cannot exceed 50MB.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("propertyType", propertyType);
      formData.append("listingType", listingType);
      formData.append("price", price);

      if (!["land", "car", "other"].includes(propertyType)) {
        formData.append("bedrooms", bedrooms);
        formData.append("bathrooms", bathrooms);
      }

      formData.append("location[state]", propertyState);
      formData.append("location[city]", city);
      formData.append("location[area]", area);
      formData.append("location[address]", address);

      // Append images using React Native's file format.
      images.forEach((image, index) => {
        const imageFile = {
          uri: image.uri,
          name: image.fileName ?? `property-image-${index + 1}.jpg`,
          type: image.mimeType ?? "image/jpeg",
        };

        formData.append(
          "images",
          imageFile as unknown as Blob
        );
      });

      // Append optional video.
      if (video) {
        const videoFile = {
          uri: video.uri,
          name: video.name,
          type: video.mimeType,
        };

        formData.append(
          "video",
          videoFile as unknown as Blob
        );
      }

      const response = await api.post(
        "/api/properties/",
        formData
      );

      console.log("Property created:", response.data);

      Alert.alert(
        "Property published",
        "Your property has been submitted successfully.",
        [
          {
            text: "Continue",
            onPress: () => {
              router.replace(
                "/(property-owner)/owner-properties"
              );
            },
          },
        ]
      );
    } catch (error: unknown) {
      console.error("Property submission error:", error);

      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const validationErrors = error.response?.data?.errors;

        if (
          Array.isArray(validationErrors) &&
          validationErrors.length > 0
        ) {
          setError(
            validationErrors[0]?.msg ??
              "Please check the information you provided."
          );
        } else {
          setError(
            error.response?.data?.message ??
              "Failed to add property. Please try again."
          );
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={goBack}
            style={styles.backButton}
            disabled={loading}
          >
            <Feather
              name="arrow-left"
              size={19}
              color="#475569"
            />
            <Text style={styles.backText}>
              Back to Properties
            </Text>
          </Pressable>

          <Text style={styles.pageTitle}>
            Add Property
          </Text>

          <Text style={styles.pageSubtitle}>
            Provide the details below to list your property on
            GreenSpringHomes.
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View style={styles.errorContainer}>
              <Feather
                name="alert-circle"
                size={18}
                color="#DC2626"
              />
              <Text style={styles.errorText}>
                {error}
              </Text>
            </View>
          ) : null}

          {/* BASIC INFORMATION */}
          <BasicInformation
            title={title}
            setTitle={setTitle}
            description={description}
            setDescription={setDescription}
            propertyType={propertyType}
            setPropertyType={handlePropertyTypeChange}
          />

          {/* LISTING DETAILS */}
          <ListingDetails
            listingType={listingType}
            setListingType={setListingType}
            price={price}
            setPrice={setPrice}
            bedrooms={bedrooms}
            setBedrooms={setBedrooms}
            bathrooms={bathrooms}
            setBathrooms={setBathrooms}
            propertyType={propertyType}
          />

          {/* LOCATION */}
          <Location
            state={propertyState}
            setState={setPropertyState}
            city={city}
            setCity={setCity}
            area={area}
            setArea={setArea}
            address={address}
            setAddress={setAddress}
          />

          {/* PROPERTY IMAGES */}
          <Images
            images={images}
            handleImageChange={handleImageChange}
            removeImage={removeImage}
          />

          {/* PROPERTY VIDEO */}
          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <View style={styles.videoIcon}>
                <Feather
                  name="video"
                  size={19}
                  color="#15803D"
                />
              </View>

              <View style={styles.sectionHeadingText}>
                <Text style={styles.sectionTitle}>
                  Property Video
                </Text>

                <Text style={styles.sectionDescription}>
                  Upload a video walkthrough of your property
                  (optional).
                </Text>
              </View>
            </View>

            {!video ? (
              <Pressable
                style={styles.videoUpload}
                onPress={handleVideoChange}
                disabled={loading}
              >
                <View style={styles.uploadIcon}>
                  <Feather
                    name="upload-cloud"
                    size={27}
                    color="#15803D"
                  />
                </View>

                <Text style={styles.uploadTitle}>
                  Select property video
                </Text>

                <Text style={styles.uploadDescription}>
                  MP4, WebM or MOV
                </Text>

                <Text style={styles.uploadLimit}>
                  Maximum size: 50MB
                </Text>
              </Pressable>
            ) : (
              <View style={styles.selectedVideo}>
                <View style={styles.selectedVideoIcon}>
                <Feather
                name="video"
                size={25}
                color="#15803D"
                />
                </View>

                <View style={styles.videoDetails}>
                  <Text
                    style={styles.videoName}
                    numberOfLines={1}
                  >
                    {video.name}
                  </Text>

                  <Text style={styles.videoSize}>
                    {(video.size / (1024 * 1024)).toFixed(2)} MB
                  </Text>
                </View>

                <Pressable
                  onPress={removeVideo}
                  style={styles.removeVideoButton}
                  disabled={loading}
                >
                  <Feather
                    name="x"
                    size={20}
                    color="#DC2626"
                  />
                </Pressable>
              </View>
            )}
          </View>

          {/* PUBLISH INFORMATION */}
          <View style={styles.publishContainer}>
            <View style={styles.publishIcon}>
              <Ionicons
                name="home-outline"
                size={20}
                color="#15803D"
              />
            </View>

            <View style={styles.publishTextContainer}>
              <Text style={styles.publishTitle}>
                Ready to publish?
              </Text>

              <Text style={styles.publishDescription}>
                Once published, your property will become visible
                to people browsing properties on GreenSpringHomes.
              </Text>
            </View>
          </View>

          {/* BUTTONS */}
          <View style={styles.buttonContainer}>
            <Pressable
              style={[
                styles.cancelButton,
                loading && styles.disabledButton,
              ]}
              onPress={goBack}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.submitButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Feather
                  name="plus"
                  size={19}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.submitButtonText}>
                {loading ? "Publishing..." : "Publish Property"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default PropertyOwnerAdd;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  pageTitle: {
    fontSize: 27,
    fontWeight: "800",
    color: "#111827",
  },
  pageSubtitle: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
    marginTop: 7,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 18,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: "#DC2626",
    lineHeight: 19,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 17,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },
  videoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeadingText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  sectionDescription: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
    marginTop: 4,
  },
  videoUpload: {
    minHeight: 175,
    borderWidth: 1.5,
    borderColor: "#D1D5DB",
    borderStyle: "dashed",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#FAFAFA",
  },
  uploadIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#374151",
  },
  uploadDescription: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 7,
  },
  uploadLimit: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 5,
  },
  selectedVideo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    gap: 11,
  },
  selectedVideoIcon: {
    width: 43,
    height: 43,
    borderRadius: 10,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  videoDetails: {
    flex: 1,
  },
  videoName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  videoSize: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 5,
  },
  removeVideoButton: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  publishContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#DCFCE7",
    borderRadius: 15,
    padding: 16,
  },
  publishIcon: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  publishTextContainer: {
    flex: 1,
  },
  publishTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#14532D",
  },
  publishDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: "#15803D",
    marginTop: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 11,
    marginTop: 2,
  },
  cancelButton: {
    flex: 0.85,
    minHeight: 51,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4B5563",
  },
  submitButton: {
    flex: 1.4,
    minHeight: 51,
    borderRadius: 12,
    backgroundColor: "#16A34A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  submitButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  disabledButton: {
    opacity: 0.55,
  },
  bottomSpacing: {
    height: 20,
  },
});
