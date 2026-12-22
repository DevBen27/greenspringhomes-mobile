import { useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View, } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { SaveFormat } from "expo-image-manipulator";
import { Ionicons } from "@expo/vector-icons";

interface ImagesProps {
  images: ImagePicker.ImagePickerAsset[];
  handleImageChange: (
    selectedImages: ImagePicker.ImagePickerAsset[]
  ) => void;
  removeImage: (index: number) => void;
}

const MAX_IMAGES = 5;
const MAX_IMAGE_WIDTH = 2000;

const Images = ({
  images,
  handleImageChange,
  removeImage,
}: ImagesProps) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const remainingImages = MAX_IMAGES - images.length;

 
const convertToJPEG = async (
  asset: ImagePicker.ImagePickerAsset,
  index: number
): Promise<ImagePicker.ImagePickerAsset> => {
  const actions =
    asset.width > MAX_IMAGE_WIDTH
      ? [{ resize: { width: MAX_IMAGE_WIDTH } }]
      : [];

  const convertedImage =
    await ImageManipulator.manipulateAsync(
      asset.uri,
      actions,
      {
        compress: 0.85,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

  return {
    ...asset,
    uri: convertedImage.uri,
    width: convertedImage.width,
    height: convertedImage.height,
    mimeType: "image/jpeg",
    fileName: `property-image-${Date.now()}-${index}.jpg`,
  };
};


  const openImagePicker = async () => {
    if (remainingImages <= 0) {
      Alert.alert(
        "Image limit reached",
        "You can upload a maximum of 5 property images."
      );
      return;
    }

    if (isProcessing) return;

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow gallery access to select property images."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: remainingImages,
        quality: 1,
      });

      if (result.canceled || !result.assets.length) return;

      setIsProcessing(true);

      const convertedImages: ImagePicker.ImagePickerAsset[] = [];

      // Process images one at a time to reduce memory usage.
      for (let index = 0; index < result.assets.length; index++) {
        const asset = result.assets[index];

        try {
          const converted = await convertToJPEG(asset, index);
          convertedImages.push(converted);
        } catch (error) {
          console.error(
            `Failed to convert image ${index + 1}:`,
            error
          );
        }
      }

      if (convertedImages.length > 0) {
        handleImageChange(convertedImages);
      }

      if (convertedImages.length < result.assets.length) {
        Alert.alert(
          "Some images could not be processed",
          `${convertedImages.length} of ${result.assets.length} images were successfully prepared. Please try selecting the remaining images again.`
        );
      }
    } catch (error) {
      console.error("Image picker error:", error);

      Alert.alert(
        "Image selection failed",
        "Something went wrong while selecting your images. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="image-outline"
            size={23}
            color="#9333EA"
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.heading}>Property Images</Text>
          <Text style={styles.subtitle}>
            Add clear photos of the property. Maximum 5 images.
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <Pressable
          onPress={openImagePicker}
          disabled={remainingImages <= 0 || isProcessing}
          style={({ pressed }) => [
            styles.uploadArea,
            pressed &&
              remainingImages > 0 &&
              !isProcessing &&
              styles.uploadAreaPressed,
            (remainingImages <= 0 || isProcessing) &&
              styles.uploadAreaDisabled,
          ]}
        >
          <View style={styles.uploadIcon}>
            <Ionicons
              name="images-outline"
              size={30}
              color="#059669"
            />
          </View>

          <Text style={styles.uploadTitle}>
            Upload property photos
          </Text>

          <Text style={styles.uploadSubtitle}>
            JPEG, PNG, WEBP and iPhone photos supported
          </Text>

          <View style={styles.chooseButton}>
            {isProcessing ? (
              <>
                <ActivityIndicator size="small" color="#059669" />
                <Text style={styles.chooseButtonText}>
                  Preparing images...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="add"
                  size={18}
                  color="#059669"
                />
                <Text style={styles.chooseButtonText}>
                  {remainingImages <= 0
                    ? "Maximum images reached"
                    : "Choose Images"}
                </Text>
              </>
            )}
          </View>

          <Text style={styles.remainingText}>
            {images.length}/{MAX_IMAGES} images selected
          </Text>
        </Pressable>

        {images.length > 0 && (
          <View style={styles.previewContainer}>
            <View style={styles.previewGrid}>
              {images.map((image, index) => (
                <View
                  key={image.assetId ?? `${image.uri}-${index}`}
                  style={styles.imageWrapper}
                >
                  <Image
                    source={{ uri: image.uri }}
                    style={styles.previewImage}
                    resizeMode="cover"
                  />

                  <Pressable
                    onPress={() => removeImage(index)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove image ${index + 1}`}
                    style={styles.removeButton}
                  >
                    <Ionicons
                      name="close"
                      size={18}
                      color="#EF4444"
                    />
                  </Pressable>

                  <View style={styles.imageNumber}>
                    <Text style={styles.imageNumberText}>
                      {index + 1}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <Text style={styles.selectedText}>
              {images.length}{" "}
              {images.length === 1 ? "image" : "images"} selected.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default Images;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  heading: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
    lineHeight: 18,
  },
  content: {
    width: "100%",
  },
  uploadArea: {
    borderWidth: 1.5,
    borderColor: "#A7F3D0",
    borderStyle: "dashed",
    borderRadius: 14,
    padding: 22,
    alignItems: "center",
    backgroundColor: "#F0FDF4",
  },
  uploadAreaPressed: {
    backgroundColor: "#DCFCE7",
  },
  uploadAreaDisabled: {
    opacity: 0.6,
  },
  uploadIcon: {
    width: 58,
    height: 58,
    borderRadius: 30,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  uploadSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 6,
    textAlign: "center",
  },
  chooseButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 9,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 16,
  },
  chooseButtonText: {
    color: "#059669",
    fontSize: 13,
    fontWeight: "700",
  },
  remainingText: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 12,
  },
  previewContainer: {
    marginTop: 20,
  },
  previewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  imageWrapper: {
    width: "31%",
    aspectRatio: 1,
    position: "relative",
    borderRadius: 10,
    overflow: "visible",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
  },
  removeButton: {
    position: "absolute",
    top: -7,
    right: -7,
    width: 27,
    height: 27,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  imageNumber: {
    position: "absolute",
    bottom: 6,
    left: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  imageNumberText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  selectedText: {
    fontSize: 12,
    color: "#059669",
    fontWeight: "600",
    marginTop: 12,
  },
});
