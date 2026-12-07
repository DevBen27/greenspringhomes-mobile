import { useEffect, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import PropertyCard from "@/components/property-card";
import { getProperties, type Property } from "@/services/property-api";

const PROPERTY_TYPES = [
  "All",
  "apartment",
  "house",
  "duplex",
  "land",
  "self-contained",
];

const BUDGET_PRESETS = [
  { label: "₦500k", value: "500000" },
  { label: "₦1M", value: "1000000" },
  { label: "₦2M", value: "2000000" },
  { label: "₦5M", value: "5000000" },
  { label: "₦10M", value: "10000000" },
];

const H_PADDING = 16;
const GAP = 12;

type Filters = {
  location: string;
  maxPrice: string;
  propertyType: string;
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function ExplorePage() {
  const { width } = useWindowDimensions();
  const cardWidth = (width - H_PADDING * 2 - GAP) / 2;

  const [properties, setProperties] = useState<Property[]>([]);
  const [location, setLocation] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [propertyType, setPropertyType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  async function searchProperties(overrides: Partial<Filters> = {}) {
    const filters: Filters = {
      location,
      maxPrice,
      propertyType,
      ...overrides,
    };

    try {
      setLoading(true);
      setError("");

      const result = await getProperties({
        location: filters.location,
        maxPrice: filters.maxPrice,
        propertyType: filters.propertyType === "All" ? "" : filters.propertyType,
      });

      setProperties(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load properties."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Runs on first load and whenever a type chip is tapped
  useEffect(() => {
    searchProperties();
  }, [propertyType]);

  function handleRefresh() {
    setRefreshing(true);
    searchProperties();
  }

  function applyFilters() {
    setFilterOpen(false);
    searchProperties();
  }

  function clearFilters() {
    setMaxPrice("");
    setFilterOpen(false);
    searchProperties({ maxPrice: "" });
  }

  const hasActiveFilter = maxPrice.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Title */}
      <View style={styles.header}>
        <Text style={styles.heading}>Explore</Text>
        <Text style={styles.subtitle}>
          Find a property that matches your needs
        </Text>
      </View>

      {/* Search pill + filter button */}
      <View style={styles.searchRow}>
        <View style={styles.searchPill}>
          <Ionicons name="search" size={18} color="#176B3A" />
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Search city, state or area"
            placeholderTextColor="#8A9890"
            style={styles.searchInput}
            returnKeyType="search"
            onSubmitEditing={() => searchProperties()}
          />
          {location.length > 0 && (
            <Pressable
              hitSlop={10}
              onPress={() => {
                setLocation("");
                searchProperties({ location: "" });
              }}
            >
              <Ionicons name="close-circle" size={18} color="#B5C1B9" />
            </Pressable>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.filterButton,
            pressed && styles.pressed,
          ]}
          onPress={() => setFilterOpen(true)}
        >
          <Ionicons name="options-outline" size={20} color="#FFFFFF" />
          {hasActiveFilter && <View style={styles.filterDot} />}
        </Pressable>
      </View>

      {/* Type chips */}
      <View style={styles.chipsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {PROPERTY_TYPES.map((type) => {
            const selected = propertyType === type;

            return (
              <Pressable
                key={type}
                onPress={() => setPropertyType(type)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text
                  style={[styles.chipText, selected && styles.chipTextSelected]}
                >
                  {capitalize(type)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Results */}
      {loading && !refreshing ? (
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 6 }).map((_, index) => (
            <View key={index} style={{ width: cardWidth }}>
              <View style={[styles.skeletonImage, { width: cardWidth }]} />
              <View style={[styles.skeletonLine, { width: "55%" }]} />
              <View style={[styles.skeletonLine, { width: "80%" }]} />
              <View style={[styles.skeletonLine, { width: "40%" }]} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cloud-offline-outline" size={28} color="#B42318" />
          </View>
          <Text style={styles.emptyTitle}>Couldn't load properties</Text>
          <Text style={styles.emptyDescription}>{error}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => searchProperties()}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item._id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            properties.length > 0 ? (
              <Text style={styles.resultsCount}>
                {properties.length}{" "}
                {properties.length === 1 ? "property" : "properties"} available
              </Text>
            ) : undefined
          }
          renderItem={({ item }) => (
            <View style={{ width: cardWidth }}>
              <PropertyCard property={item} />
            </View>
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#176B3A"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="search-outline" size={28} color="#176B3A" />
              </View>
              <Text style={styles.emptyTitle}>No matching properties</Text>
              <Text style={styles.emptyDescription}>
                Try another location or adjust your filters.
              </Text>
            </View>
          }
        />
      )}

      {/* Filter bottom sheet */}
      <Modal
        visible={filterOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable
            style={styles.backdrop}
            onPress={() => setFilterOpen(false)}
          />

          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filters</Text>
              <Pressable hitSlop={10} onPress={() => setFilterOpen(false)}>
                <Ionicons name="close" size={22} color="#14201A" />
              </Pressable>
            </View>

            <Text style={styles.sheetLabel}>Maximum budget (₦)</Text>
            <TextInput
              value={maxPrice}
              onChangeText={setMaxPrice}
              placeholder="e.g. 5000000"
              placeholderTextColor="#8A9890"
              keyboardType="numeric"
              style={styles.sheetInput}
            />

            <View style={styles.presetRow}>
              {BUDGET_PRESETS.map((preset) => {
                const selected = maxPrice === preset.value;

                return (
                  <Pressable
                    key={preset.value}
                    onPress={() => setMaxPrice(preset.value)}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.sheetActions}>
              <Pressable style={styles.clearButton} onPress={clearFilters}>
                <Text style={styles.clearButtonText}>Clear</Text>
              </Pressable>

              <Pressable style={styles.applyButton} onPress={applyFilters}>
                <Text style={styles.applyButtonText}>Show properties</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F6F8F6",
    paddingTop: Platform.OS === "android" ? RNStatusBar.currentHeight ?? 24 : 0,
  },
  pressed: {
    opacity: 0.85,
  },

  /* Header */
  header: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 14,
  },
  heading: {
    color: "#0F2A1D",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: "#6B7A71",
    fontSize: 13,
    marginTop: 4,
  },

  /* Search */
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: H_PADDING,
  },
  searchPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingHorizontal: 16,
    height: 50,
    shadowColor: "#0F2A1D",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    color: "#14201A",
    fontSize: 14,
    paddingVertical: 0,
  },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#176B3A",
    alignItems: "center",
    justifyContent: "center",
  },
  filterDot: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#4ADE80",
    borderWidth: 1.5,
    borderColor: "#176B3A",
  },

  /* Chips */
  chipsWrap: {
    marginTop: 14,
    marginBottom: 10,
  },
  chipRow: {
    paddingHorizontal: H_PADDING,
    gap: 8,
  },
  chip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1EAE4",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  chipSelected: {
    backgroundColor: "#0F2A1D",
    borderColor: "#0F2A1D",
  },
  chipText: {
    color: "#264234",
    fontSize: 13,
    fontWeight: "600",
  },
  chipTextSelected: {
    color: "#FFFFFF",
  },

  /* List */
  listContent: {
    paddingHorizontal: H_PADDING,
    paddingTop: 16,
    paddingBottom: 40,
  },
  columnWrapper: {
    gap: GAP,
    marginBottom: 20,
  },
  resultsCount: {
    color: "#6B7A71",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 14,
  },

  /* Skeleton */
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    paddingHorizontal: H_PADDING,
    paddingTop: 30,
  },
  skeletonImage: {
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: "#E6EEE8",
    marginBottom: 10,
  },
  skeletonLine: {
    height: 10,
    borderRadius: 5,
    backgroundColor: "#E6EEE8",
    marginBottom: 7,
  },

  /* Empty / error */
  emptyState: {
    paddingHorizontal: 30,
    paddingTop: 60,
    alignItems: "center",
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: "#14201A",
    fontWeight: "800",
    fontSize: 17,
    marginTop: 16,
  },
  emptyDescription: {
    color: "#6B7A71",
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
  retryButton: {
    backgroundColor: "#176B3A",
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 18,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  /* Filter sheet */
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(8, 24, 16, 0.45)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  sheetHandle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D5DED8",
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  sheetTitle: {
    color: "#14201A",
    fontSize: 20,
    fontWeight: "800",
  },
  sheetLabel: {
    color: "#264234",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  sheetInput: {
    backgroundColor: "#F6F8F6",
    borderWidth: 1,
    borderColor: "#E1EAE4",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: "#14201A",
    fontSize: 15,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  sheetActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 26,
  },
  clearButton: {
    paddingHorizontal: 22,
    paddingVertical: 15,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D5DED8",
    alignItems: "center",
  },
  clearButtonText: {
    color: "#264234",
    fontWeight: "700",
    fontSize: 14,
  },
  applyButton: {
    flex: 1,
    backgroundColor: "#176B3A",
    paddingVertical: 15,
    borderRadius: 999,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
});