
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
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
import { router } from "expo-router";
import {
  MapPin,
  Clock,
  Search,
  Users,
  BriefcaseBusiness,
  ChevronRight,
  RefreshCw,
} from "lucide-react-native";
import Toast from "react-native-toast-message";
import api from "../../services/api";

interface ServiceProvider {
  _id: string;

  image?: {
    url?: string;
    publicId?: string;
  };

  service: string;
  description: string;
  experience: number;
  location: string;

  provider: {
    firstname: string;
    lastname: string;
    phoneNumber: string | null;
    whatsappNumber: string | null;
  };

  contactVisible: boolean;
}

const TenantServiceProviders = () => {
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch service providers
  const fetchServiceProviders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/api/service-providers");

      setProviders(response.data.serviceProviders ?? []);
    } catch (error: unknown) {
      console.error("FETCH SERVICE PROVIDERS ERROR:", error);

      setError("Unable to load service providers. Please try again.");

      Toast.show({
        type: "error",
        text1: "Unable to load professionals",
        text2: "Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchServiceProviders();
  }, [fetchServiceProviders]);

  // Generate categories dynamically
  const categories = useMemo(() => {
    return [
      ...new Set(
        providers
          .map((provider) => provider.service)
          .filter(Boolean)
      ),
    ];
  }, [providers]);

  // Filter providers
  const filteredProviders = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return providers.filter((provider) => {
      const matchesCategory =
        !activeCategory || provider.service === activeCategory;

      const providerName = [
        provider.provider?.firstname,
        provider.provider?.lastname,
      ]
        .filter(Boolean)
        .join(" ");

      const matchesSearch =
        !searchTerm ||
        [
          providerName,
          provider.service,
          provider.location,
          provider.description,
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm);

      return matchesCategory && matchesSearch;
    });
  }, [providers, activeCategory, search]);

  // Open provider profile
  const handleViewProfile = (providerId: string) => {
    router.push(`./${providerId}`);
  };

  // Provider card
  const renderProvider = ({ item }: { item: ServiceProvider }) => {
    const providerName = [
      item.provider?.firstname,
      item.provider?.lastname,
    ]
      .filter(Boolean)
      .join(" ") || "Service Provider";

    return (
      <Pressable
        onPress={() => handleViewProfile(item._id)}
        style={({ pressed }) => [
          styles.providerCard,
          pressed && styles.cardPressed,
        ]}
      >
        {/* Provider Image */}
        <View style={styles.imageContainer}>
          {item.image?.url ? (
            <Image
              source={{ uri: item.image.url }}
              style={styles.providerImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Users size={35} color="#94A3B8" />
            </View>
          )}

          {/* Service Category */}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText} numberOfLines={1}>
              {item.service}
            </Text>
          </View>
        </View>

        {/* Provider Information */}
        <View style={styles.providerDetails}>
          <Text style={styles.providerName} numberOfLines={1}>
            {providerName}
          </Text>

          <Text
            style={styles.providerDescription}
            numberOfLines={2}
          >
            {item.description || "Professional service provider."}
          </Text>

          {/* Location */}
          <View style={styles.detailRow}>
            <MapPin size={14} color="#16A34A" />

            <Text style={styles.detailText} numberOfLines={1}>
              {item.location || "Location not specified"}
            </Text>
          </View>

          {/* Experience */}
          <View style={styles.detailRow}>
            <Clock size={14} color="#16A34A" />

            <Text style={styles.detailText} numberOfLines={1}>
              {item.experience} years experience
            </Text>
          </View>

          {/* View Profile */}
          <View style={styles.profileButton}>
            <Text style={styles.profileButtonText}>
              View Profile
            </Text>

            <ChevronRight size={16} color="#15803D" />
          </View>
        </View>
      </Pressable>
    );
  };

  // Empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <BriefcaseBusiness size={38} color="#16A34A" />
      </View>

      <Text style={styles.emptyTitle}>
        No service providers found
      </Text>

      <Text style={styles.emptyDescription}>
        Try another search or select a different service category.
      </Text>

      {(search || activeCategory) && (
        <Pressable
          onPress={() => {
            setSearch("");
            setActiveCategory("");
          }}
          style={styles.clearButton}
        >
          <Text style={styles.clearButtonText}>
            Clear Filters
          </Text>
        </Pressable>
      )}
    </View>
  );

  // Header containing search and categories
  const renderHeader = () => (
    <View>
      {/* Page Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Find Service Providers
        </Text>

        <Text style={styles.headerSubtitle}>
          Discover professionals who can help with your property needs.
        </Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Search size={19} color="#94A3B8" />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, service or location..."
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />

        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <Text style={styles.clearSearch}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* Service Categories */}
      <View style={styles.categorySection}>
        <Text style={styles.sectionTitle}>
          Service Categories
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          <Pressable
            onPress={() => setActiveCategory("")}
            style={[
              styles.categoryButton,
              !activeCategory && styles.activeCategoryButton,
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                !activeCategory && styles.activeCategoryText,
              ]}
            >
              All Services
            </Text>
          </Pressable>

          {categories.map((category) => {
            const isActive = activeCategory === category;

            return (
              <Pressable
                key={category}
                onPress={() => setActiveCategory(category)}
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
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Available Professionals */}
      <View style={styles.professionalsHeader}>
        <View style={styles.professionalsTitleContainer}>
          <Text style={styles.professionalsTitle}>
            Available Professionals
          </Text>

          <Text style={styles.professionalsSubtitle}>
            Browse professionals and view their profiles.
          </Text>
        </View>

        <Text style={styles.resultsCount}>
          {filteredProviders.length} found
        </Text>
      </View>

      {error !== "" && (
        <Pressable
          onPress={() => void fetchServiceProviders()}
          style={styles.errorBanner}
        >
          <RefreshCw size={16} color="#DC2626" />

          <Text style={styles.errorBannerText}>
            {error} Tap to retry.
          </Text>
        </Pressable>
      )}
    </View>
  );

  // Initial loading screen
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#16A34A" />

        <Text style={styles.loadingText}>
          Loading service providers...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredProviders}
        keyExtractor={(item) => item._id}
        renderItem={renderProvider}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchServiceProviders(true)}
            colors={["#16A34A"]}
            tintColor="#16A34A"
          />
        }
      />
    </View>
  );
};

export default TenantServiceProviders;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },

  loadingText: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 14,
  },

  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 30,
    flexGrow: 1,
  },

  header: {
    paddingTop: 24,
    paddingBottom: 18,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#0F172A",
  },

  headerSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: "#64748B",
    marginTop: 7,
  },

  searchContainer: {
    height: 50,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#1E293B",
    paddingVertical: 0,
  },

  clearSearch: {
    fontSize: 17,
    color: "#64748B",
    paddingHorizontal: 4,
  },

  categorySection: {
    marginTop: 27,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 13,
  },

  categoryList: {
    gap: 9,
    paddingBottom: 5,
  },

  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },

  activeCategoryButton: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },

  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },

  activeCategoryText: {
    color: "#FFFFFF",
  },

  professionalsHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 27,
    marginBottom: 17,
    gap: 5,
  },

  professionalsTitleContainer: {
    flex: 1,
  },

  professionalsTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  professionalsSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 5,
  },

  resultsCount: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
    marginBottom: 3,
  },

  columnWrapper: {
    gap: 11,
    marginBottom: 13,
  },

  providerCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },

  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  imageContainer: {
    height: 125,
    backgroundColor: "#F1F5F9",
  },

  providerImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  categoryBadge: {
    position: "absolute",
    top: 8,
    left: 7,
    right: 7,
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
    elevation: 2,
  },

  categoryBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#15803D",
  },

  providerDetails: {
    flex: 1,
    padding: 10,
  },

  providerName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },

  providerDescription: {
    fontSize: 10,
    lineHeight: 15,
    color: "#64748B",
    marginTop: 5,
    minHeight: 30,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 9,
  },

  detailText: {
    flex: 1,
    fontSize: 10,
    color: "#64748B",
  },

  profileButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#16A34A",
    borderRadius: 8,
    paddingVertical: 9,
    marginTop: 13,
    gap: 3,
  },

  profileButtonText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#15803D",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 55,
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 50,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 12,
    lineHeight: 20,
    color: "#64748B",
    textAlign: "center",
    marginTop: 10,
  },

  clearButton: {
    backgroundColor: "#16A34A",
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 20,
  },

  clearButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    gap: 8,
    marginBottom: 15,
  },

  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: "#DC2626",
  },
});
