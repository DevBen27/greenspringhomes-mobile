import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, } from "react-native";
import { Heart } from "lucide-react-native";
import Toast from "react-native-toast-message";
import api from "../../services/api";

interface SavePropertyButtonProps {
  propertyId: string;
}

const SavePropertyButton = ({
  propertyId,
}: SavePropertyButtonProps) => {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // Check if property is already saved
  useEffect(() => {
    let cancelled = false;

    const checkSavedStatus = async () => {
      try {
        setChecking(true);

        const response = await api.get(
          `/api/saved-properties/${propertyId}/status`
        );

        if (!cancelled) {
          setIsSaved(response.data.isSaved);
        }
      } catch (error) {
        console.error("CHECK SAVED STATUS ERROR:", error);
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    };

    checkSavedStatus();

    return () => {
      cancelled = true;
    };
  }, [propertyId]);

  // Toggle saved property
  const handleToggleSave = async () => {
    if (loading || checking) return;

    try {
      setLoading(true);

      if (isSaved) {
        await api.delete(
          `/api/saved-properties/${propertyId}`
        );

        setIsSaved(false);

        Toast.show({
          type: "success",
          text1: "Property removed",
          text2: "Property removed from saved properties.",
        });
      } else {
        await api.post(
          `/api/saved-properties/${propertyId}`
        );

        setIsSaved(true);

        Toast.show({
          type: "success",
          text1: "Property saved!",
          text2: "Property added to your saved properties.",
        });
      }
    } catch (error) {
      console.error("SAVE PROPERTY ERROR:", error);

      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: "Unable to update saved property.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable
      onPress={handleToggleSave}
      disabled={loading || checking}
      accessibilityRole="button"
      accessibilityLabel={
        isSaved ? "Remove saved property" : "Save property"
      }
      accessibilityState={{
        disabled: loading || checking,
        selected: isSaved,
      }}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        (loading || checking) && styles.disabled,
      ]}
    >
      {checking || loading ? (
        <ActivityIndicator
          size="small"
          color="#14532D"
        />
      ) : (
        <Heart
          size={21}
          color={isSaved ? "#EF4444" : "#475569"}
          fill={isSaved ? "#EF4444" : "transparent"}
          strokeWidth={2}
        />
      )}
    </Pressable>
  );
};

export default SavePropertyButton;

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.95)",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },

  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },

  disabled: {
    opacity: 0.6,
  },
});
