import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Image, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/use-auth";
import api from "@/services/api";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

export interface Property {
  _id: string;
  owner:
    | string
    | {
        _id: string;
        firstname: string;
        lastname: string;
        phoneNumber?: string | null;
        whatsappNumber?: string | null;
      };

  title: string;
  description: string;

  propertyType: string;
  listingType: string;

  price: number;
  bedrooms: number;
  bathrooms: number;

  images: {
    url: string;
    publicId: string;
  }[];

  status: string;
  verificationStatus: string;

  views: number;

  location: {
    state: string;
    city: string;
    area: string;
    address: string;
  };

  createdAt: string;
  updatedAt: string;
  isFeatured: boolean;
  priority: number;

  video?: {
    url: string;
    publicId: string;
  } | null;
}

const PREVIEW_COUNT = 3;

const GREEN = "#16A34A";
const DARK = "#111827";
const GRAY = "#6B7280";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

const formatPrice = (price: number) => {
  return `₦${(price ?? 0).toLocaleString("en-NG")}`;
};

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

const StatCard = ({
  icon,
  label,
  value,
  background,
  color,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: number;
  background: string;
  color: string;
}) => {
  return (
    <View style={styles.statCard}>
      <View
        style={[
          styles.statIcon,
          { backgroundColor: background },
        ]}
      >
        <Feather name={icon} size={20} color={color} />
      </View>

      <Text style={styles.statValue}>
        {value.toLocaleString()}
      </Text>

      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
};

// --------------------------------------------------
// SECTION HEADER
// --------------------------------------------------

const SectionHeader = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: () => void;
}) => {
  const router = useRouter();

  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>

        {subtitle && (
          <Text style={styles.sectionSubtitle}>
            {subtitle}
          </Text>
        )}
      </View>

      {action && (
        <Pressable
          style={styles.viewAllButton}
          onPress={action}
        >
          <Text style={styles.viewAllText}>View all</Text>
          <Feather name="arrow-right" size={16} color={GREEN} />
        </Pressable>
      )}
    </View>
  );
};

// --------------------------------------------------
// PROPERTY SKELETON
// --------------------------------------------------

const CardSkeleton = () => {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonImage} />

      <View style={{ flex: 1, gap: 10 }}>
        <View style={styles.skeletonLine} />
        <View style={[styles.skeletonLine, { width: "65%" }]} />
        <View style={[styles.skeletonLine, { width: "45%" }]} />
      </View>
    </View>
  );
};

// --------------------------------------------------
// CONTACT BANNER
// --------------------------------------------------

const CompleteContactBanner = ({
  user,
}: {
  user: any;
}) => {
  const router = useRouter();

  const hasPhone = Boolean(user?.phoneNumber);

  if (hasPhone) return null;

  return (
    <Pressable
      style={styles.contactBanner}
      onPress={() => router.push("/property-owner/settings" as any)}
    >
      <View style={styles.bannerIcon}>
        <Feather name="phone" size={20} color="#D97706" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.bannerTitle}>
          Complete your contact details
        </Text>

        <Text style={styles.bannerDescription}>
          Add your phone number so potential tenants can reach you.
        </Text>
      </View>

      <Feather name="chevron-right" size={20} color="#D97706" />
    </Pressable>
  );
};

// --------------------------------------------------
// PUBLIC PROPERTY LINK
// --------------------------------------------------

const PublicPropertyLink = ({
  user,
}: {
  user: any;
}) => {
  const slug = user?.publicProfile?.slug;

  const publicUrl = slug
    ? `https://greenspringhome.com/owner/${slug}`
    : null;

  const router = useRouter();

  return (
    <View style={styles.publicCard}>
      <View style={styles.publicIcon}>
        <Feather name="globe" size={20} color="#7C3AED" />
      </View>

      <Text style={styles.publicTitle}>
        Your public profile
      </Text>

      <Text style={styles.publicDescription}>
        Share your property listings with potential tenants.
      </Text>

      {publicUrl ? (
        <Pressable
          style={styles.publicButton}
          onPress={() => router.push("/property-owner/settings" as any)}
        >
          <Feather name="external-link" size={15} color="#FFFFFF" />
          <Text style={styles.publicButtonText}>
            Manage profile
          </Text>
        </Pressable>
      ) : (
        <Pressable
          style={styles.publicButton}
          onPress={() => router.push("/property-owner/settings" as any)}
        >
          <Text style={styles.publicButtonText}>
            Create your profile
          </Text>
        </Pressable>
      )}
    </View>
  );
};

// --------------------------------------------------
// QUICK ACTIONS
// --------------------------------------------------

const QuickActions = () => {
  const router = useRouter();

  const actions = [
    {
      label: "Add property",
      description: "Create a new listing",
      icon: "plus-circle",
      color: GREEN,
      route: "/property-owner/properties/add",
    },
    {
      label: "My properties",
      description: "Manage your listings",
      icon: "home",
      color: "#2563EB",
      route: "/property-owner/properties",
    },
    {
      label: "Support",
      description: "Get help from our team",
      icon: "headphones",
      color: "#9333EA",
      route: "/property-owner/support",
    },
    {
      label: "Settings",
      description: "Manage your account",
      icon: "settings",
      color: "#D97706",
      route: "/property-owner/settings",
    },
  ] as const;

  return (
    <View style={styles.quickActionsCard}>
      <Text style={styles.sectionTitle}>Quick actions</Text>

      <Text style={styles.sectionSubtitle}>
        Manage your account easily
      </Text>

      <View style={{ marginTop: 12 }}>
        {actions.map((action) => (
          <Pressable
            key={action.label}
            style={styles.quickAction}
            onPress={() => router.push(action.route as any)}
          >
            <View
              style={[
                styles.quickActionIcon,
                { backgroundColor: `${action.color}15` },
              ]}
            >
              <Feather
                name={action.icon}
                size={20}
                color={action.color}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.quickActionTitle}>
                {action.label}
              </Text>

              <Text style={styles.quickActionDescription}>
                {action.description}
              </Text>
            </View>

            <Feather
              name="chevron-right"
              size={19}
              color="#9CA3AF"
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

// --------------------------------------------------
// RECENT ACTIVITY
// --------------------------------------------------

const RecentActivity = () => {
  return (
    <View style={styles.activityCard}>
      <Text style={styles.sectionTitle}>Recent activity</Text>

      <Text style={styles.sectionSubtitle}>
        Stay updated on your property activities.
      </Text>

      <View style={styles.emptyActivity}>
        <Feather
          name="activity"
          size={26}
          color="#9CA3AF"
        />

        <Text style={styles.emptyActivityText}>
          No recent activity to display.
        </Text>
      </View>
    </View>
  );
};

// --------------------------------------------------
// MAIN DASHBOARD
// --------------------------------------------------

const PropertyOwnerHome = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { currentUser } = useAuth();

  const firstName = currentUser?.firstname || "there";

  const [properties, setProperties] = useState<Property[]>([]);
  const [propertiesCount, setPropertiesCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [toDelete, setToDelete] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  // --------------------------------------------------
  // FETCH PROPERTIES
  // --------------------------------------------------

  const getUserProperties = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/api/properties/");

      const list: Property[] = response.data.properties ?? [];

      setProperties(list);
      setPropertiesCount(response.data.count ?? list.length);
    } catch (error) {
      console.error("FETCH PROPERTIES ERROR:", error);

      Alert.alert(
        "Unable to load properties",
        "Couldn't load your properties. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    getUserProperties();
  }, []);

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const stats = useMemo(
    () => ({
      active: properties.filter(
        (property) => property.status === "active"
      ).length,

      views: properties.reduce(
        (sum, property) => sum + (property.views ?? 0),
        0
      ),

      pending: properties.filter(
        (property) => property.verificationStatus !== "approved"
      ).length,
    }),
    [properties]
  );

  // --------------------------------------------------
  // DELETE PROPERTY
  // --------------------------------------------------

  const confirmDelete = async () => {
    if (!toDelete || deleting) return;

    const id = toDelete._id;

    setDeleting(true);

    try {
      await api.delete(`/api/properties/${id}`);

      setProperties((previous) =>
        previous.filter((property) => property._id !== id)
      );

      setPropertiesCount((previous) =>
        Math.max(previous - 1, 0)
      );

      setToDelete(null);

      Alert.alert(
        "Property deleted",
        "Your property has been successfully removed."
      );
    } catch (error) {
      console.error("DELETE PROPERTY ERROR:", error);

      Alert.alert(
        "Delete failed",
        "Couldn't delete this property. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  const preview = properties.slice(0, PREVIEW_COUNT);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: 115 + insets.bottom,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => getUserProperties(true)}
            colors={[GREEN]}
            tintColor={GREEN}
          />
        }
      >
        {/* CONTACT BANNER */}
        <CompleteContactBanner user={currentUser} />

        {/* HEADER */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>
              {getGreeting()}, {firstName}
            </Text>

            <Text style={styles.headerDescription}>
              Manage your properties and connect with potential tenants.
            </Text>
          </View>
        </View>

        {/* OVERVIEW */}
        <Text style={styles.overviewTitle}>Overview</Text>

        <View style={styles.statsGrid}>
          <StatCard
            icon="home"
            label="Total properties"
            value={propertiesCount}
            background="#DCFCE7"
            color="#16A34A"
          />

          <StatCard
            icon="check-circle"
            label="Active listings"
            value={stats.active}
            background="#D1FAE5"
            color="#059669"
          />

          <StatCard
            icon="clock"
            label="Awaiting verification"
            value={stats.pending}
            background="#FEF3C7"
            color="#D97706"
          />

          <StatCard
            icon="eye"
            label="Total views"
            value={stats.views}
            background="#DBEAFE"
            color="#2563EB"
          />
        </View>

        {/* PUBLIC PROFILE */}
        <PublicPropertyLink user={currentUser} />

        {/* MY PROPERTIES */}
        <View style={styles.propertiesCard}>
          <SectionHeader
            title="My properties"
            subtitle="Your latest listings"
            action={() =>
              router.push("/property-owner/properties" as any)
            }
          />

          <View style={styles.propertiesContent}>
            {loading ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : properties.length === 0 ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Feather
                    name="home"
                    size={30}
                    color={GREEN}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  No properties yet
                </Text>

                <Text style={styles.emptyDescription}>
                  List your first property so people can find it
                  on GreenSpringHomes.
                </Text>

                <Pressable
                  style={styles.primaryButton}
                  onPress={() =>
                    router.push(
                      "/property-owner/properties/add" as any
                    )
                  }
                >
                  <Feather name="plus" size={19} color="#FFFFFF" />

                  <Text style={styles.primaryButtonText}>
                    Add your first property
                  </Text>
                </Pressable>
              </View>
            ) : (
              <>
                {preview.map((property) => {
                  const isActive = property.status === "active";

                  const approved =
                    property.verificationStatus === "approved";

                  return (
                    <View
                      key={property._id}
                      style={styles.propertyCard}
                    >
                      {/* PROPERTY DETAILS */}
                      <Pressable
                        style={styles.propertyMain}
                        onPress={() =>
                          router.push(
                            `/property-owner/properties/${property._id}` as any
                          )
                        }
                      >
                        {/* IMAGE */}
                        <View style={styles.propertyImageContainer}>
                          <Image
                            source={
                              property.images?.[0]?.url
                                ? { uri: property.images[0].url }
                                : require("@/assets/images/GreenSpringHomes1.jpg")
                            }
                            style={styles.propertyImage}
                            resizeMode="cover"
                          />

                          <View
                            style={[
                              styles.statusBadge,
                              {
                                backgroundColor: isActive
                                  ? "#16A34A"
                                  : "#6B7280",
                              },
                            ]}
                          >
                            <View style={styles.statusDot} />

                            <Text style={styles.statusText}>
                              {property.status || "Unknown"}
                            </Text>
                          </View>
                        </View>

                        {/* DETAILS */}
                        <View style={styles.propertyDetails}>
                          <Text
                            style={styles.propertyTitle}
                            numberOfLines={2}
                          >
                            {property.title}
                          </Text>

                          <View style={styles.locationRow}>
                            <Feather
                              name="map-pin"
                              size={13}
                              color={GREEN}
                            />

                            <Text
                              style={styles.locationText}
                              numberOfLines={1}
                            >
                              {[
                                property.location?.area,
                                property.location?.city,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </Text>
                          </View>

                          <Text style={styles.propertyPrice}>
                            {formatPrice(property.price)}
                          </Text>

                          <Text style={styles.listingType}>
                            / {property.listingType}
                          </Text>

                          <View style={styles.propertyFeatures}>
                            <View style={styles.featureItem}>
                              <Feather
                                name="moon"
                                size={14}
                                color={GREEN}
                              />
                              <Text style={styles.featureText}>
                                {property.bedrooms}
                              </Text>
                            </View>

                            <View style={styles.featureItem}>
                              <Feather
                                name="droplet"
                                size={14}
                                color={GREEN}
                              />
                              <Text style={styles.featureText}>
                                {property.bathrooms}
                              </Text>
                            </View>

                            <View style={styles.featureItem}>
                              <Feather
                                name="home"
                                size={14}
                                color={GREEN}
                              />
                              <Text
                                style={styles.featureText}
                                numberOfLines={1}
                              >
                                {property.propertyType}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </Pressable>

                      {/* PROPERTY FOOTER */}
                      <View style={styles.propertyFooter}>
                        <View style={styles.propertyStats}>
                          <View style={styles.footerItem}>
                            <Feather
                              name="eye"
                              size={14}
                              color={GREEN}
                            />

                            <Text style={styles.footerText}>
                              {property.views ?? 0} views
                            </Text>
                          </View>

                          <View style={styles.footerItem}>
                            <Feather
                              name={
                                approved ? "check-circle" : "clock"
                              }
                              size={14}
                              color={approved ? GREEN : "#D97706"}
                            />

                            <Text
                              style={[
                                styles.footerText,
                                {
                                  color: approved ? GREEN : "#D97706",
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {property.verificationStatus}
                            </Text>
                          </View>
                        </View>

                        {/* ACTION BUTTONS */}
                        <View style={styles.propertyActions}>
                          <Pressable
                            style={styles.viewButton}
                            onPress={() =>
                              router.push(
                                `/property-owner/properties/${property._id}` as any
                              )
                            }
                          >
                            <Feather
                              name="eye"
                              size={15}
                              color="#374151"
                            />
                          </Pressable>

                          <Pressable
                            style={styles.editButton}
                            onPress={() =>
                              router.push(
                                `/property-owner/properties/edit/${property._id}` as any
                              )
                            }
                          >
                            <Feather
                              name="edit-2"
                              size={15}
                              color={GREEN}
                            />
                          </Pressable>

                          <Pressable
                            style={styles.deleteButton}
                            onPress={() => setToDelete(property)}
                          >
                            <Feather
                              name="trash-2"
                              size={15}
                              color="#DC2626"
                            />
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })}

                {/* SEE ALL */}
                {properties.length > PREVIEW_COUNT && (
                  <Pressable
                    style={styles.seeAllButton}
                    onPress={() =>
                      router.push(
                        "/property-owner/properties" as any
                      )
                    }
                  >
                    <Text style={styles.seeAllText}>
                      See all {propertiesCount} properties
                    </Text>

                    <Feather
                      name="arrow-right"
                      size={17}
                      color={GREEN}
                    />
                  </Pressable>
                )}
              </>
            )}
          </View>
        </View>

        {/* QUICK ACTIONS */}
        <QuickActions />

        {/* RECENT ACTIVITY */}
        <RecentActivity />
      </ScrollView>

      {/* FLOATING ADD BUTTON */}
      <Pressable
        style={[
          styles.floatingButton,
          { bottom: 85 + insets.bottom },
        ]}
        onPress={() =>
          router.push(
            "/property-owner/properties/add" as any
          )
        }
      >
        <Feather name="plus" size={21} color="#FFFFFF" />

        <Text style={styles.floatingButtonText}>
          Add property
        </Text>
      </Pressable>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        visible={!!toDelete}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => {
          if (!deleting) setToDelete(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (!deleting) setToDelete(null);
            }}
          />

          <View
            style={[
              styles.modalContent,
              {
                paddingBottom: Math.max(insets.bottom, 24),
              },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.deleteIcon}>
              <Feather
                name="alert-triangle"
                size={23}
                color="#DC2626"
              />
            </View>

            <Text style={styles.modalTitle}>
              Delete this property?
            </Text>

            <Text style={styles.modalDescription}>
              <Text style={{ fontWeight: "700", color: DARK }}>
                {toDelete?.title}
              </Text>{" "}
              will be removed from GreenSpringHomes. This can't
              be undone.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.keepButton}
                disabled={deleting}
                onPress={() => setToDelete(null)}
              >
                <Text style={styles.keepButtonText}>
                  Keep it
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.confirmDeleteButton,
                  deleting && { opacity: 0.6 },
                ]}
                disabled={deleting}
                onPress={confirmDelete}
              >
                {deleting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Feather
                      name="trash-2"
                      size={16}
                      color="#FFFFFF"
                    />

                    <Text style={styles.confirmDeleteText}>
                      Delete
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default PropertyOwnerHome;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  scrollContent: {
    padding: 16,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 24,
  },

  greeting: {
    fontSize: 25,
    fontWeight: "800",
    color: DARK,
    letterSpacing: -0.5,
  },

  headerDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: GRAY,
    marginTop: 6,
  },

  overviewTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: DARK,
    marginBottom: 12,
  },

  // Contact banner
  contactBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 16,
    marginBottom: 16,
  },

  bannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
  },

  bannerTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#92400E",
  },

  bannerDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: "#A16207",
    marginTop: 4,
  },

  // Statistics
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },

  statCard: {
    width: "48%",
    flexGrow: 1,
    flexBasis: "45%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 1,
  },

  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  statValue: {
    fontSize: 25,
    fontWeight: "800",
    color: DARK,
    marginTop: 12,
  },

  statLabel: {
    fontSize: 11,
    color: GRAY,
    marginTop: 4,
  },

  // Public profile
  publicCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EDE9FE",
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },

  publicIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  publicTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: DARK,
  },

  publicDescription: {
    fontSize: 12,
    color: GRAY,
    lineHeight: 19,
    marginTop: 5,
  },

  publicButton: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    backgroundColor: "#7C3AED",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 14,
  },

  publicButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  // Sections
  propertiesCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    marginBottom: 20,
    overflow: "hidden",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: DARK,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: GRAY,
    marginTop: 5,
  },

  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 6,
  },

  viewAllText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "600",
  },

  propertiesContent: {
    padding: 12,
    gap: 12,
  },

  // Property card
  propertyCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },

  propertyMain: {
    flexDirection: "row",
    padding: 10,
    gap: 11,
  },

  propertyImageContainer: {
    width: 112,
    height: 130,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
  },

  propertyImage: {
    width: "100%",
    height: "100%",
  },

  statusBadge: {
    position: "absolute",
    top: 6,
    left: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
  },

  statusText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFF",
    textTransform: "capitalize",
  },

  propertyDetails: {
    flex: 1,
    justifyContent: "flex-start",
    minWidth: 0,
  },

  propertyTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: DARK,
    lineHeight: 19,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },

  locationText: {
    flex: 1,
    fontSize: 10,
    color: GRAY,
  },

  propertyPrice: {
    fontSize: 15,
    fontWeight: "800",
    color: DARK,
    marginTop: 9,
  },

  listingType: {
    fontSize: 10,
    color: GRAY,
    textTransform: "capitalize",
    marginTop: 2,
  },

  propertyFeatures: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    marginTop: "auto",
    paddingTop: 8,
  },

  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  featureText: {
    fontSize: 10,
    color: "#4B5563",
    textTransform: "capitalize",
  },

  // Property footer
  propertyFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    padding: 11,
    backgroundColor: "#F9FAFB",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },

  propertyStats: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    flex: 1,
  },

  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  footerText: {
    fontSize: 10,
    color: GRAY,
  },

  propertyActions: {
    flexDirection: "row",
    gap: 7,
  },

  viewButton: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },

  editButton: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    alignItems: "center",
    justifyContent: "center",
  },

  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FECACA",
    alignItems: "center",
    justifyContent: "center",
  },

  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#BBF7D0",
    padding: 14,
    borderRadius: 12,
  },

  seeAllText: {
    fontSize: 12,
    fontWeight: "600",
    color: GREEN,
  },

  // Empty state
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 15,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 18,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: DARK,
  },

  emptyDescription: {
    fontSize: 12,
    lineHeight: 20,
    color: GRAY,
    textAlign: "center",
    marginTop: 7,
    maxWidth: 260,
  },

  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: GREEN,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 18,
  },

  primaryButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Skeleton
  skeletonCard: {
    flexDirection: "row",
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    borderRadius: 14,
  },

  skeletonImage: {
    width: 105,
    height: 115,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
  },

  skeletonLine: {
    height: 12,
    width: "85%",
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
  },

  // Quick actions
  quickActionsCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    marginBottom: 20,
  },

  quickAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  quickActionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  quickActionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: DARK,
  },

  quickActionDescription: {
    fontSize: 11,
    color: GRAY,
    marginTop: 4,
  },

  // Activity
  activityCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    marginBottom: 15,
  },

  emptyActivity: {
    alignItems: "center",
    paddingVertical: 30,
    gap: 10,
  },

  emptyActivityText: {
    fontSize: 12,
    color: GRAY,
  },

  // Floating button
  floatingButton: {
    position: "absolute",
    right: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: GREEN,
    paddingHorizontal: 19,
    paddingVertical: 15,
    borderRadius: 30,
    elevation: 6,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },

  floatingButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Delete modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.55)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },

  modalHandle: {
    width: 40,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#E5E7EB",
    alignSelf: "center",
    marginBottom: 22,
  },

  deleteIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: DARK,
  },

  modalDescription: {
    fontSize: 13,
    lineHeight: 22,
    color: GRAY,
    marginTop: 10,
  },

  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 25,
  },

  keepButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
  },

  keepButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },

  confirmDeleteButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    backgroundColor: "#DC2626",
    borderRadius: 12,
  },

  confirmDeleteText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
