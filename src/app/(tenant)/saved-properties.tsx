import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, View, } from "react-native";
import { router } from "expo-router";
import { Heart, MapPin, BookmarkX, RefreshCw, Home, ChevronRight, } from "lucide-react-native";
import Toast from "react-native-toast-message";
import api from "../../services/api";

interface Property {
  _id: string;
  title: string;
  description: string;
  propertyType: string;
  listingType: "rent" | "sale";
  price: number;
  bedrooms: number;
  bathrooms: number;
  status: "active" | "inactive" | "rented" | "sold";

  location: {
    state: string;
    city: string;
    area: string;
    address: string;
  };

  images: {
    url: string;
    publicId: string;
  }[];
}

interface SavedProperty {
  _id: string;
  user: string;
  property: Property;
  createdAt: string;
}

const SavedProperties = () => {
  const [savedProperties, setSavedProperties] = useState<SavedProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Fetch saved properties
  const fetchSavedProperties = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/api/saved-properties");

      setSavedProperties(response.data.savedProperties ?? []);
    } catch (error) {
      console.error("FETCH SAVED PROPERTIES ERROR:", error);

      setError("Unable to load saved properties. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchSavedProperties();
  }, [fetchSavedProperties]);

  // Pull to refresh
  const handleRefresh = () => {
    void fetchSavedProperties(true);
  };

  // Remove saved property
  const handleRemoveSaved = async (propertyId: string) => {
    if (removingId) return;

    try {
      setRemovingId(propertyId);

      await api.delete(`/api/saved-properties/${propertyId}`);

      setSavedProperties((previous) =>
        previous.filter(
          (saved) => saved.property._id !== propertyId
        )
      );

      Toast.show({
        type: "success",
        text1: "Property removed",
        text2: "Property removed from saved properties.",
      });
    } catch (error) {
      console.error("REMOVE SAVED PROPERTY ERROR:", error);

      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: "Unable to remove saved property.",
      });
    } finally {
      setRemovingId(null);
    }
  };

  // Navigate to property details
  const handleViewDetails = (propertyId: string) => {
    router.push(`/(public)/property/${propertyId}`);
  };

  // Loading screen
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#16A34A" />

        <Text style={styles.loadingText}>
          Loading your saved properties...
        </Text>
      </View>
    );
  }

  // Error screen
  if (error && savedProperties.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>

        <Pressable
          onPress={() => void fetchSavedProperties()}
          style={styles.retryButton}
        >
          <RefreshCw size={17} color="#FFFFFF" />

          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  // Empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <BookmarkX size={38} color="#16A34A" />
      </View>

      <Text style={styles.emptyTitle}>
        No saved properties yet
      </Text>

      <Text style={styles.emptyDescription}>
        You haven't saved any properties yet. Explore available
        properties and tap the heart icon to save the ones you like.
      </Text>

      <Pressable
        onPress={() => router.replace("/(public)/explore")}
        style={styles.exploreButton}
      >
        <Home size={18} color="#FFFFFF" />

        <Text style={styles.exploreButtonText}>
          Explore Properties
        </Text>
      </Pressable>
    </View>
  );

  // Property card
  const renderProperty = ({ item }: { item: SavedProperty }) => {
    const property = item.property;

    if (!property) return null;

    const imageUrl = property.images?.[0]?.url;

    const location = [
      property.location?.area,
      property.location?.city,
      property.location?.state,
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <View style={styles.propertyCard}>

        {/* Property Image */}
        <View style={styles.imageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.propertyImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Home size={40} color="#94A3B8" />
            </View>
          )}

          {/* Status */}
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {property.status === "active"
                ? "Available"
                : property.status}
            </Text>
          </View>

          {/* Remove Button */}
          <Pressable
            onPress={() => handleRemoveSaved(property._id)}
            disabled={removingId === property._id}
            style={styles.removeButton}
          >
            {removingId === property._id ? (
              <ActivityIndicator size="small" color="#EF4444" />
            ) : (
              <Heart
                size={22}
                color="#EF4444"
                fill="#EF4444"
              />
            )}
          </Pressable>
        </View>

        {/* Property Details */}
        <View style={styles.propertyDetails}>
          <Text style={styles.propertyTitle} numberOfLines={1}>
            {property.title}
          </Text>

          {/* Location */}
          <View style={styles.locationRow}>
            <MapPin size={15} color="#64748B" />

            <Text style={styles.locationText} numberOfLines={1}>
              {location || "Location unavailable"}
            </Text>
          </View>

          {/* Property Information */}
          <View style={styles.infoRow}>
            <Text style={styles.infoText}>
              {property.bedrooms} Bedrooms
            </Text>

            <View style={styles.dot} />

            <Text style={styles.infoText}>
              {property.bathrooms} Bathrooms
            </Text>
          </View>

          {/* Price and Details */}
          <View style={styles.bottomRow}>
            <View style={styles.priceContainer}>
              <Text style={styles.price}>
                ₦{Number(property.price || 0).toLocaleString("en-NG")}
              </Text>

              <Text style={styles.listingType}>
                {property.listingType === "rent"
                  ? "For Rent"
                  : "For Sale"}
              </Text>
            </View>

            <Pressable
              onPress={() => handleViewDetails(property._id)}
              style={styles.detailsButton}
            >
              <Text style={styles.detailsButtonText}>
                View details
              </Text>

              <ChevronRight size={16} color="#14532D" />
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Saved Properties
        </Text>

        <Text style={styles.headerSubtitle}>
          Properties you've saved for later.
        </Text>
      </View>

      {/* Properties Count */}
      {savedProperties.length > 0 && (
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            {savedProperties.length}{" "}
            {savedProperties.length === 1
              ? "saved property"
              : "saved properties"}
          </Text>
        </View>
      )}

      {/* Saved Properties List */}
      <FlatList
        data={savedProperties}
        keyExtractor={(item) => item._id}
        renderItem={renderProperty}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          savedProperties.length === 0 && styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#16A34A"]}
            tintColor="#16A34A"
          />
        }
      />
    </View>
  );
};

export default SavedProperties;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 18,
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#0F172A",
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 6,
  },

  countContainer: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  countText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
    flexGrow: 1,
  },

  propertyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },

  imageContainer: {
    height: 210,
    backgroundColor: "#F1F5F9",
  },

  propertyImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  statusBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#15803D",
    textTransform: "capitalize",
  },

  removeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 42,
    height: 42,
    borderRadius: 50,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },

  propertyDetails: {
    padding: 17,
  },

  propertyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 5,
  },

  locationText: {
    flex: 1,
    fontSize: 12,
    color: "#64748B",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 13,
    gap: 9,
  },

  infoText: {
    fontSize: 12,
    color: "#64748B",
  },

  dot: {
    width: 4,
    height: 4,
    borderRadius: 5,
    backgroundColor: "#94A3B8",
  },

  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    marginTop: 17,
    paddingTop: 15,
    gap: 8,
  },

  priceContainer: {
    flex: 1,
  },

  price: {
    fontSize: 18,
    fontWeight: "800",
    color: "#15803D",
  },

  listingType: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },

  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 11,
    paddingVertical: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#16A34A",
    gap: 2,
  },

  detailsButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#14532D",
  },

  centerContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  loadingText: {
    marginTop: 15,
    fontSize: 14,
    color: "#64748B",
  },

  errorText: {
    fontSize: 14,
    color: "#EF4444",
    textAlign: "center",
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16A34A",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 35,
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 50,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: "#64748B",
    textAlign: "center",
    marginTop: 12,
  },

  exploreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#15803D",
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 25,
    gap: 9,
  },

  exploreButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
