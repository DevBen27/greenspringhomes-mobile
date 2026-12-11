import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import api from "@/services/api";
import SavePropertyButton from "@/components/tenant/SavePropertyButton";

type Property = {
  _id: string;
  title: string;
  propertyType: string;
  price: number;
  images?: {
    url: string;
  }[];
  location?: {
    area?: string;
    city?: string;
    state?: string;
  };
  isFeatured?: boolean;
  priority?: number;
  verificationStatus?: string;
};

const categories = [
  { label: "All Properties", value: "" },
  { label: "Apartments", value: "apartment" },
  { label: "Houses", value: "house" },
  { label: "Duplexes", value: "duplex" },
  { label: "Bungalows", value: "bungalow" },
  { label: "Self Contained", value: "self-contained" },
  { label: "Estates", value: "estate" },
  { label: "Land", value: "land" },
  { label: "Offices", value: "office" },
  { label: "Shops", value: "shop" },
  { label: "Cars", value: "car" },
  { label: "Others", value: "other" },
];

const TenantHome = () => {
  const [userProperties, setUserProperties] = useState<Property[]>([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const getUserProperties = async () => {
    try {
      setError("");

      const response = await api.get("/api/properties/all");

      setUserProperties(response.data.properties);
    } catch (error: unknown) {
      console.error("Failed to fetch properties:", error);
      setError("Unable to load properties. Please try again.");
    }
  };

  useEffect(() => {
    const loadProperties = async () => {
      setLoading(true);
      await getUserProperties();
      setLoading(false);
    };

    loadProperties();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await getUserProperties();
    setRefreshing(false);
  };

  const filteredProperties = useMemo(() => {
    return userProperties
      .filter((property) => {
        const matchesCategory =
          !activeCategory ||
          property.propertyType === activeCategory;

        const location = [
          property.location?.area,
          property.location?.city,
          property.location?.state,
        ]
          .filter(Boolean)
          .join(" ");

        const searchText =
          `${property.title} ${location} ${property.propertyType}`.toLowerCase();

        const matchesSearch = searchText.includes(
          searchQuery.trim().toLowerCase()
        );

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) {
          return Number(b.isFeatured) - Number(a.isFeatured);
        }

        return (b.priority ?? 0) - (a.priority ?? 0);
      });
  }, [userProperties, activeCategory, searchQuery]);

  const renderProperty = ({ item }: { item: Property }) => {
    const location = [
      item.location?.area,
      item.location?.city,
      item.location?.state,
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <View style={styles.propertyCard}>
        {/* Property image */}
        <View style={styles.imageContainer}>
          {item.images?.[0]?.url ? (
            <Image
              source={{ uri: item.images[0].url }}
              style={styles.propertyImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons
                name="image-outline"
                size={35}
                color="#9ca3af"
              />
              <Text style={styles.placeholderText}>
                No image available
              </Text>
            </View>
          )}

          {/* Verification badge */}
          {item.verificationStatus === "verified" && (
            <View style={styles.verifiedBadge}>
              <Ionicons
                name="checkmark-circle"
                size={12}
                color="#047857"
              />
              <Text style={styles.verifiedText}>
                Verified
              </Text>
            </View>
          )}

          {/* Save button */}
          <View style={styles.saveButton}>
            <SavePropertyButton propertyId={item._id} />
          </View>
        </View>

        {/* Property details */}
        <View style={styles.propertyDetails}>
          <Text style={styles.propertyTitle} numberOfLines={1}>
            {item.title}
          </Text>

          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={13}
              color="#64748b"
            />

            <Text style={styles.locationText} numberOfLines={1}>
              {location || "Location unavailable"}
            </Text>
          </View>

          <View style={styles.cardDivider} />

          <Text style={styles.price}>
            ₦{(item.price ?? 0).toLocaleString()}
            <Text style={styles.pricePeriod}> / year</Text>
          </Text>

          <Pressable
            onPress={() =>
              router.push(`/tenant/details/${item._id}` as never)
            }
            style={styles.detailsButton}
          >
            <Text style={styles.detailsButtonText}>
              View details
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredProperties}
        keyExtractor={(item) => item._id}
        renderItem={renderProperty}
        numColumns={2}
        columnWrapperStyle={styles.propertyRow}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#059669"
            colors={["#059669"]}
          />
        }
        ListHeaderComponent={
          <View>
            {/* Search */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={21}
                color="#94a3b8"
              />

              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search properties, locations..."
                placeholderTextColor="#94a3b8"
                style={styles.searchInput}
                returnKeyType="search"
              />

              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery("")}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color="#94a3b8"
                  />
                </Pressable>
              )}
            </View>

            {/* Categories */}
            <View style={styles.categorySection}>
              <Text style={styles.sectionTitle}>
                Categories
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryList}
              >
                {categories.map((category) => {
                  const isActive =
                    activeCategory === category.value;

                  return (
                    <Pressable
                      key={category.label}
                      onPress={() =>
                        setActiveCategory(category.value)
                      }
                      style={[
                        styles.categoryButton,
                        isActive && styles.activeCategoryButton,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          isActive && styles.activeCategoryText,
                        ]}
                      >
                        {category.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Available properties heading */}
            <View style={styles.propertiesHeading}>
              <View>
                <Text style={styles.sectionTitle}>
                  Available Properties
                </Text>

                <Text style={styles.resultsText}>
                  {filteredProperties.length} properties found
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.stateContainer}>
              <ActivityIndicator
                size="large"
                color="#059669"
              />
              <Text style={styles.stateText}>
                Loading properties...
              </Text>
            </View>
          ) : (
            <View style={styles.stateContainer}>
              <Ionicons
                name={error ? "cloud-offline-outline" : "home-outline"}
                size={45}
                color="#9ca3af"
              />

              <Text style={styles.emptyTitle}>
                {error
                  ? "Something went wrong"
                  : activeCategory
                    ? `No ${activeCategory} properties available`
                    : "No properties available"}
              </Text>

              <Text style={styles.emptyDescription}>
                {error ||
                  "Try selecting another category or check back later."}
              </Text>

              {error && (
                <Pressable
                  onPress={getUserProperties}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>
                    Try again
                  </Text>
                </Pressable>
              )}
            </View>
          )
        }
      />
    </View>
  );
};

export default TenantHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  listContent: {
    paddingHorizontal: 14,
    paddingTop: 20,
    paddingBottom: 30,
    flexGrow: 1,
  },
  searchContainer: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 13,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0f172a",
  },
  categorySection: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#0f172a",
  },
  categoryList: {
    gap: 9,
    paddingTop: 15,
    paddingBottom: 5,
  },
  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },
  activeCategoryButton: {
    backgroundColor: "#059669",
    borderColor: "#059669",
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  activeCategoryText: {
    color: "#ffffff",
  },
  propertiesHeading: {
    marginTop: 27,
    marginBottom: 17,
  },
  resultsText: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 5,
  },
  propertyRow: {
    justifyContent: "space-between",
    gap: 11,
    marginBottom: 13,
  },
  propertyCard: {
    flex: 1,
    maxWidth: "49%",
    backgroundColor: "#ffffff",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1.15,
    backgroundColor: "#f1f5f9",
    position: "relative",
  },
  propertyImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  placeholderText: {
    fontSize: 10,
    color: "#9ca3af",
  },
  verifiedBadge: {
    position: "absolute",
    top: 8,
    left: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#d1fae5",
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 20,
  },
  verifiedText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#047857",
  },
  saveButton: {
    position: "absolute",
    top: 7,
    right: 7,
  },
  propertyDetails: {
    flex: 1,
    padding: 10,
  },
  propertyTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0f172a",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 5,
  },
  locationText: {
    flex: 1,
    fontSize: 10,
    color: "#64748b",
  },
  cardDivider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 9,
  },
  price: {
    fontSize: 14,
    fontWeight: "800",
    color: "#047857",
  },
  pricePeriod: {
    fontSize: 10,
    fontWeight: "400",
    color: "#64748b",
  },
  detailsButton: {
    borderWidth: 1,
    borderColor: "#059669",
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
    marginTop: 10,
  },
  detailsButtonText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#047857",
  },
  stateContainer: {
    flex: 1,
    minHeight: 230,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 12,
  },
  stateText: {
    color: "#64748b",
    fontSize: 13,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: "#64748b",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#059669",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 9,
    marginTop: 5,
  },
  retryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
