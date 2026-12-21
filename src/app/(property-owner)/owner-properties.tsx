
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import axios from "axios";

import api from "@/services/api";

type StatusFilter = "all" | "active" | "inactive";

interface PropertyLocation {
  area?: string;
  city?: string;
  state?: string;
  address?: string;
}

interface PropertyImage {
  url?: string;
}

interface Property {
  _id: string;
  title: string;
  description?: string;
  propertyType: string;
  listingType: string;
  price: number;
  bedrooms?: number;
  bathrooms?: number;
  views?: number;
  status: string;
  verificationStatus: string;
  location?: PropertyLocation;
  images?: PropertyImage[];
}

interface PropertiesResponse {
  properties: Property[];
  count: number;
}

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

const formatPrice = (price: number) => {
  return `₦${Number(price || 0).toLocaleString("en-NG")}`;
};

const OwnerProperties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertiesCount, setPropertiesCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");

  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch owner's properties
  const getUserProperties = useCallback(async () => {
    try {
      const response = await api.get<PropertiesResponse>(
        "/api/properties/"
      );

      const fetchedProperties = response.data.properties ?? [];

      setProperties(fetchedProperties);
      setPropertiesCount(
        response.data.count ?? fetchedProperties.length
      );
    } catch (error: unknown) {
      console.error("Unable to load properties:", error);

      Alert.alert(
        "Unable to load properties",
        "Couldn't load your properties. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    getUserProperties();
  }, [getUserProperties]);

  // Pull to refresh
  const handleRefresh = () => {
    setRefreshing(true);
    getUserProperties();
  };

  // Property statistics
  const activeCount = useMemo(
    () =>
      properties.filter(
        (property) => property.status === "active"
      ).length,
    [properties]
  );

  const inactiveCount = properties.length - activeCount;

  // Search and filter
  const visibleProperties = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active"
          ? property.status === "active"
          : property.status !== "active");

      const searchableContent = [
        property.title,
        property.location?.area,
        property.location?.city,
        property.location?.state,
        property.propertyType,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        (!searchTerm || searchableContent.includes(searchTerm))
      );
    });
  }, [properties, query, filter]);

  // Navigate to Add Property
  const handleAddProperty = () => {
    router.push("/(property-owner)/property-owner-add");
  };

  // View property
  const handleViewProperty = (propertyId: string) => {
    router.push({
      pathname: "/(public)/property/[propertyId]",
      params: { propertyId },
    });
  };

  // Edit property
  const handleEditProperty = (property: Property) => {
    router.push("/update");
  };

  // Delete property
  const confirmDelete = (property: Property) => {
    Alert.alert(
      "Delete this property?",
      `${property.title} will be removed from GreenSpringHomes. This action cannot be undone.`,
      [
        {
          text: "Keep it",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteProperty(property._id),
        },
      ],
      { cancelable: true }
    );
  };

  const deleteProperty = async (id: string) => {
    if (deletingId) return;

    setDeletingId(id);

    try {
      await api.delete(`/api/properties/${id}`);

      setProperties((previousProperties) =>
        previousProperties.filter(
          (property) => property._id !== id
        )
      );

      setPropertiesCount((previousCount) =>
        Math.max(previousCount - 1, 0)
      );

      Alert.alert(
        "Property deleted",
        "The property has been removed successfully."
      );
    } catch (error: unknown) {
      console.error("Property deletion failed:", error);

      let message = "Couldn't delete this property. Please try again.";

      if (axios.isAxiosError(error)) {
        const responseMessage = error.response?.data?.message;

        if (typeof responseMessage === "string") {
          message = responseMessage;
        }
      }

      Alert.alert("Delete failed", message);
    } finally {
      setDeletingId(null);
    }
  };

  // Reset search and filters
  const resetSearch = () => {
    setQuery("");
    setFilter("all");
  };

  // Property statistics card
  const StatCard = ({
    icon,
    label,
    value,
    backgroundColor,
    iconColor,
  }: {
    icon: React.ReactNode;
    label: string;
    value: number;
    backgroundColor: string;
    iconColor: string;
  }) => (
    <View style={styles.statCard}>
      <View
        style={[
          styles.statIcon,
          { backgroundColor },
        ]}
      >
        {icon}
      </View>

      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>

      <Text style={styles.statValue}>
        {value}
      </Text>
    </View>
  );

  // Loading skeleton
  const LoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#16A34A" />
      <Text style={styles.loadingText}>
        Loading your properties...
      </Text>
    </View>
  );

  // Empty state
  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Feather name="home" size={35} color="#16A34A" />
      </View>

      <Text style={styles.emptyTitle}>
        No properties yet
      </Text>

      <Text style={styles.emptyDescription}>
        List your first property so people searching on
        GreenSpringHomes can find it.
      </Text>

      <Pressable
        style={styles.emptyButton}
        onPress={handleAddProperty}
      >
        <Feather name="plus" size={19} color="#FFFFFF" />
        <Text style={styles.emptyButtonText}>
          Add your first property
        </Text>
      </Pressable>
    </View>
  );

  // No search results
  const NoResults = () => (
    <View style={styles.noResultsContainer}>
      <View style={styles.noResultsIcon}>
        <Feather name="search" size={25} color="#9CA3AF" />
      </View>

      <Text style={styles.noResultsTitle}>
        No matching properties
      </Text>

      <Text style={styles.noResultsDescription}>
        Try a different search or clear the filter.
      </Text>

      <Pressable
        style={styles.resetButton}
        onPress={resetSearch}
      >
        <Text style={styles.resetButtonText}>
          Reset search
        </Text>
      </Pressable>
    </View>
  );

  // Individual property card
  const renderProperty = ({ item }: { item: Property }) => {
    const isActive = item.status === "active";
    const approved = item.verificationStatus === "approved";
    const isDeleting = deletingId === item._id;

    const location = [
      item.location?.area,
      item.location?.city,
      item.location?.state,
    ]
      .filter(Boolean)
      .join(", ");

    const imageUrl = item.images?.[0]?.url;

    return (
      <View style={styles.propertyCard}>
        {/* Property image */}
        <View style={styles.propertyImageContainer}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.propertyImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Feather
                name="image"
                size={35}
                color="#9CA3AF"
              />
              <Text style={styles.imagePlaceholderText}>
                No image available
              </Text>
            </View>
          )}

          <View
            style={[
              styles.statusBadge,
              isActive
                ? styles.activeBadge
                : styles.inactiveBadge,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                isActive
                  ? styles.activeDot
                  : styles.inactiveDot,
              ]}
            />
            <Text
              style={[
                styles.statusText,
                isActive
                  ? styles.activeStatusText
                  : styles.inactiveStatusText,
              ]}
            >
              {item.status}
            </Text>
          </View>

          <View style={styles.imagePrice}>
            <Text style={styles.imagePriceText}>
              {formatPrice(item.price)}
            </Text>

            <Text style={styles.imagePriceType}>
              / {item.listingType}
            </Text>
          </View>
        </View>

        {/* Property information */}
        <View style={styles.propertyDetails}>
          <Text style={styles.propertyTitle}>
            {item.title}
          </Text>

          <View style={styles.locationRow}>
            <Feather
              name="map-pin"
              size={14}
              color="#16A34A"
            />

            <Text
              style={styles.locationText}
              numberOfLines={2}
            >
              {location || "Location not provided"}
            </Text>
          </View>

          <Text style={styles.desktopPrice}>
            {formatPrice(item.price)}
          </Text>

          <Text style={styles.listingType}>
            For {item.listingType}
          </Text>

          {/* Features */}
          <View style={styles.featuresContainer}>
            {typeof item.bedrooms === "number" && (
              <View style={styles.featureBadge}>
                <Ionicons
                  name="bed-outline"
                  size={16}
                  color="#15803D"
                />
                <Text style={styles.featureText}>
                  {item.bedrooms} Bed
                </Text>
              </View>
            )}

            {typeof item.bathrooms === "number" && (
              <View style={styles.featureBadge}>
                <Ionicons
                  name="water-outline"
                  size={16}
                  color="#15803D"
                />
                <Text style={styles.featureText}>
                  {item.bathrooms} Bath
                </Text>
              </View>
            )}

            <View style={styles.featureBadge}>
              <Feather
                name="home"
                size={15}
                color="#15803D"
              />
              <Text style={styles.featureText}>
                {item.propertyType}
              </Text>
            </View>
          </View>

          {/* Views and verification */}
          <View style={styles.metaContainer}>
            <View style={styles.metaItem}>
              <Feather
                name="eye"
                size={14}
                color="#16A34A"
              />
              <Text style={styles.metaText}>
                {item.views ?? 0} views
              </Text>
            </View>

            <View style={styles.metaItem}>
              {approved ? (
                <Feather
                  name="check-circle"
                  size={14}
                  color="#15803D"
                />
              ) : (
                <Feather
                  name="clock"
                  size={14}
                  color="#D97706"
                />
              )}

              <Text
                style={[
                  styles.verificationText,
                  approved
                    ? styles.approvedText
                    : styles.pendingText,
                ]}
              >
                {item.verificationStatus || "pending"}
              </Text>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsContainer}>
            <Pressable
              style={styles.viewButton}
              onPress={() => handleViewProperty(item._id)}
            >
              <Feather name="eye" size={15} color="#374151" />
              <Text style={styles.viewButtonText}>
                View
              </Text>
            </Pressable>

            <Pressable
              style={styles.editButton}
              onPress={() => handleEditProperty(item)}
            >
              <Feather name="edit-2" size={15} color="#15803D" />
              <Text style={styles.editButtonText}>
                Edit
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.deleteButton,
                isDeleting && styles.disabledButton,
              ]}
              onPress={() => confirmDelete(item)}
              disabled={Boolean(deletingId)}
            >
              {isDeleting ? (
                <ActivityIndicator
                  size="small"
                  color="#DC2626"
                />
              ) : (
                <Feather
                  name="trash-2"
                  size={15}
                  color="#DC2626"
                />
              )}

              <Text style={styles.deleteButtonText}>
                {isDeleting ? "Deleting" : "Delete"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.pageTitle}>
              My Properties
            </Text>

            <Text style={styles.pageSubtitle}>
              Manage everything you've listed on GreenSpringHomes.
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={handleAddProperty}
          >
            <Feather name="plus" size={19} color="#FFFFFF" />
            <Text style={styles.addButtonText}>
              Add
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <LoadingState />
        ) : (
          <FlatList
            data={visibleProperties}
            keyExtractor={(item) => item._id}
            renderItem={renderProperty}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => (
              <View style={styles.separator} />
            )}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor="#16A34A"
                colors={["#16A34A"]}
              />
            }
            ListHeaderComponent={
              <View>
                {/* Statistics */}
                <View style={styles.statsContainer}>
                  <StatCard
                    icon={
                      <Feather
                        name="home"
                        size={19}
                        color="#16A34A"
                      />
                    }
                    label="Total"
                    value={propertiesCount}
                    backgroundColor="#F0FDF4"
                    iconColor="#16A34A"
                  />

                  <StatCard
                    icon={
                      <Feather
                        name="check-circle"
                        size={19}
                        color="#059669"
                      />
                    }
                    label="Active"
                    value={activeCount}
                    backgroundColor="#ECFDF5"
                    iconColor="#059669"
                  />

                  <StatCard
                    icon={
                      <Feather
                        name="clock"
                        size={19}
                        color="#6B7280"
                      />
                    }
                    label="Inactive"
                    value={inactiveCount}
                    backgroundColor="#F3F4F6"
                    iconColor="#6B7280"
                  />
                </View>

                {/* Search */}
                <View style={styles.searchContainer}>
                  <Feather
                    name="search"
                    size={19}
                    color="#9CA3AF"
                  />

                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search by title or location"
                    placeholderTextColor="#9CA3AF"
                    style={styles.searchInput}
                    returnKeyType="search"
                    autoCapitalize="none"
                  />

                  {query.length > 0 && (
                    <Pressable
                      onPress={() => setQuery("")}
                      style={styles.clearSearch}
                    >
                      <Feather
                        name="x"
                        size={17}
                        color="#6B7280"
                      />
                    </Pressable>
                  )}
                </View>

                {/* Filters */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filtersContainer}
                >
                  {FILTERS.map((item) => {
                    const selected = filter === item.key;

                    return (
                      <Pressable
                        key={item.key}
                        onPress={() => setFilter(item.key)}
                        style={[
                          styles.filterButton,
                          selected && styles.selectedFilter,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterText,
                            selected && styles.selectedFilterText,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {/* Results count */}
                {properties.length > 0 && (
                  <Text style={styles.resultsText}>
                    Showing {visibleProperties.length} of{" "}
                    {properties.length}{" "}
                    {properties.length === 1
                      ? "property"
                      : "properties"}
                  </Text>
                )}
              </View>
            }
            ListEmptyComponent={
              properties.length === 0 ? (
                <EmptyState />
              ) : (
                <NoResults />
              )
            }
            ListFooterComponent={
              <View style={styles.footerSpacing} />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default OwnerProperties;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 14,
    paddingBottom: 20,
  },
  headerTextContainer: {
    flex: 1,
  },
  pageTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#111827",
  },
  pageSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 5,
    lineHeight: 18,
  },
  addButton: {
    backgroundColor: "#16A34A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 14,
    height: 43,
    borderRadius: 12,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: 25,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 19,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F3F4F6",
    borderRadius: 15,
    padding: 11,
  },
  statIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },
  statLabel: {
    color: "#6B7280",
    fontSize: 11,
    fontWeight: "600",
  },
  statValue: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 3,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 13,
    height: 49,
    paddingHorizontal: 13,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: "#111827",
    fontSize: 13,
    height: "100%",
  },
  clearSearch: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  filtersContainer: {
    flexDirection: "row",
    gap: 9,
    paddingVertical: 15,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingHorizontal: 19,
    paddingVertical: 9,
  },
  selectedFilter: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  filterText: {
    color: "#6B7280",
    fontSize: 13,
    fontWeight: "600",
  },
  selectedFilterText: {
    color: "#FFFFFF",
  },
  resultsText: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 12,
  },
  separator: {
    height: 15,
  },
  propertyCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F3F4F6",
    borderRadius: 17,
    overflow: "hidden",
  },
  propertyImageContainer: {
    height: 205,
    backgroundColor: "#F3F4F6",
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
    gap: 8,
  },
  imagePlaceholderText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  statusBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },
  activeBadge: {
    backgroundColor: "#16A34A",
  },
  inactiveBadge: {
    backgroundColor: "#FFFFFF",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    backgroundColor: "#FFFFFF",
  },
  inactiveDot: {
    backgroundColor: "#9CA3AF",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  activeStatusText: {
    color: "#FFFFFF",
  },
  inactiveStatusText: {
    color: "#374151",
  },
  imagePrice: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  imagePriceText: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "800",
  },
  imagePriceType: {
    color: "#6B7280",
    fontSize: 10,
    textTransform: "capitalize",
    marginTop: 2,
  },
  propertyDetails: {
    padding: 15,
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    lineHeight: 23,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 7,
  },
  locationText: {
    flex: 1,
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
  desktopPrice: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    marginTop: 12,
  },
  listingType: {
    fontSize: 11,
    color: "#6B7280",
    textTransform: "capitalize",
    marginTop: 2,
  },
  featuresContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  featureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
  },
  featureText: {
    fontSize: 11,
    color: "#374151",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  metaContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 18,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    marginTop: 15,
    paddingTop: 13,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 11,
    color: "#6B7280",
  },
  verificationText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  approvedText: {
    color: "#15803D",
  },
  pendingText: {
    color: "#D97706",
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 15,
  },
  viewButton: {
    flex: 1,
    minHeight: 41,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  viewButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#374151",
  },
  editButton: {
    flex: 1,
    minHeight: 41,
    borderWidth: 1,
    borderColor: "#BBF7D0",
    backgroundColor: "#F0FDF4",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  editButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#15803D",
  },
  deleteButton: {
    flex: 1,
    minHeight: 41,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  deleteButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#DC2626",
  },
  disabledButton: {
    opacity: 0.5,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 13,
  },
  loadingText: {
    color: "#6B7280",
    fontSize: 13,
  },
  emptyContainer: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCFCE7",
    borderStyle: "dashed",
    borderRadius: 22,
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 45,
  },
  emptyIcon: {
    width: 75,
    height: 75,
    borderRadius: 23,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  emptyDescription: {
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#16A34A",
    paddingHorizontal: 17,
    paddingVertical: 13,
    borderRadius: 11,
    marginTop: 21,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  noResultsContainer: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 35,
  },
  noResultsIcon: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  noResultsTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  noResultsDescription: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 6,
    textAlign: "center",
  },
  resetButton: {
    borderWidth: 1,
    borderColor: "#BBF7D0",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 17,
  },
  resetButtonText: {
    fontSize: 12,
    color: "#15803D",
    fontWeight: "600",
  },
  footerSpacing: {
    height: 25,
  },
});
