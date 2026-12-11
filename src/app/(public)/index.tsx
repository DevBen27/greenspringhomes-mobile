import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Platform, Pressable, SafeAreaView, ScrollView, StatusBar as RNStatusBar, StyleSheet, Text, View,} from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import PropertyCard from "@/components/property-card";
import { getProperties, type Property } from "@/services/property-api";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const ROLES: {
  icon: IconName;
  title: string;
  description: string;
  route: string;
}[] = [
  {
    icon: "home-outline",
    title: "I need a home",
    description: "Browse verified properties",
    route: "/(public)/explore",
  },
  {
    icon: "key-outline",
    title: "I own property",
    description: "List it and find tenants",
    route: "/auth/register",
  },
  {
    icon: "construct-outline",
    title: "I offer a service or want to hire",
    description: "Carpenters, plumbers and more",
    route: "/auth/register",
  },
];

const TRUST: { icon: IconName; label: string }[] = [
  { icon: "shield-checkmark-outline", label: "Verified properties" },
  { icon: "lock-closed-outline", label: "Secure bookings" },
  { icon: "ribbon-outline", label: "Skilled professionals" },
  { icon: "chatbubbles-outline", label: "24/7 support" },
];

const STEPS = [
  { title: "Discover", description: "Explore available properties" },
  { title: "Compare", description: "Find what suits your budget" },
  { title: "Connect", description: "Reach property owners directly" },
];

export default function PublicHomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadProperties() {
      try {
        setLoading(true);
        const result = await getProperties();

        if (mounted) {
          setProperties(result);
          setError("");
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProperties();

    return () => {
      mounted = false;
    };
  }, []);
  const heroPlayer = useVideoPlayer(
  require("../../../assets/videos/hero-background.mp4"),
  (player) => {
    player.loop = true;
    player.muted = true;
    player.play();
  }
);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandContainer}>
          <Image
            source={require("../../../assets/images/GreenSpringLogo.jpeg")}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.logo} numberOfLines={1}>
            GreenSpring<Text style={styles.logoAccent}>Homes</Text>
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            style={({ pressed }) => [
              styles.headerButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(public)/explore")}
          >
            <Ionicons name="search" size={14} color="#14532D" />
            <Text style={styles.headerButtonText}>Explore</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.joinButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/auth/register")}
          >
            <Text style={styles.joinButtonText}>Join</Text>
            <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
        
{/* Hero */}
      <View style={styles.hero}>
        {/* Fallback image */}
        <Image
          source={require("../../../assets/images/GreenSpringHomes1.jpg")}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        {/* Background video */}
        <VideoView
          player={heroPlayer}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          nativeControls={false}
          allowsPictureInPicture={false}
        />

        {/* Dark overlays */}
        <View style={styles.heroOverlay} />
        <View style={styles.heroOverlayBottom} />

        {/* Hero content */}
        <View style={styles.heroContent}>
          <View style={styles.heroBadge}>
            <Ionicons
              name="shield-checkmark"
              size={16}
              color="#86EFAC"
            />
            <Text style={styles.heroBadgeText}>
              Tenants, property owners and trusted professionals
            </Text>
          </View>

          <Text style={styles.heroTitle}>
            Find a Home.{"\n"}
            List a Property.{"\n"}
            <Text style={styles.heroTitleAccent}>Hire a Pro.</Text>
          </Text>

          <Text style={styles.heroDescription}>
            GreenSpringHomes brings everyone in property together.
            Tenants find verified homes, owners reach genuine tenants,
            and skilled professionals get hired.
          </Text>

          {/* Audience cards */}
          <View style={styles.audienceCards}>
            <Pressable
              style={({ pressed }) => [
                styles.audienceCard,
                pressed && styles.audienceCardPressed,
              ]}
              onPress={() => router.push("/(public)/explore")}
            >
              <View style={styles.audienceIcon}>
                <Ionicons name="home-outline" size={22} color="#4ADE80" />
              </View>

              <View style={styles.audienceText}>
                <Text style={styles.audienceTitle}>I need a home</Text>
                <Text style={styles.audienceDescription}>
                  Browse verified properties
                </Text>
                <Text style={styles.audienceCTA}>Explore Properties →</Text>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.audienceCard,
                pressed && styles.audienceCardPressed,
              ]}
              onPress={() => router.push("/auth/register")}
            >
              <View style={styles.audienceIcon}>
                <Ionicons name="key-outline" size={22} color="#4ADE80" />
              </View>

              <View style={styles.audienceText}>
                <Text style={styles.audienceTitle}>I own property</Text>
                <Text style={styles.audienceDescription}>
                  List it and find tenants
                </Text>
                <Text style={styles.audienceCTA}>List Your Property →</Text>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.audienceCard,
                pressed && styles.audienceCardPressed,
              ]}
              onPress={() => router.push("/auth/register")}
            >
              <View style={styles.audienceIcon}>
                <Ionicons name="construct-outline" size={22} color="#4ADE80" />
              </View>

              <View style={styles.audienceText}>
                <Text style={styles.audienceTitle}>
                  I offer a service / I Hire
                </Text>
                <Text style={styles.audienceDescription}>
                  Carpenters, plumbers and more
                </Text>
                <Text style={styles.audienceCTA}>
                  Join as a Professional →
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Trust points */}
          <View style={styles.heroTrustPoints}>
            {[
              "Verified Properties",
              "Secure Bookings",
              "Skilled Professionals",
              "24/7 Support",
            ].map((point) => (
              <View key={point} style={styles.heroTrustItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color="#4ADE80"
                />
                <Text style={styles.heroTrustText}>{point}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>


        {/* Role cards, overlapping the hero */}
        <View style={styles.rolesContainer}>
          {ROLES.map((role) => (
            <Pressable
              key={role.title}
              style={({ pressed }) => [
                styles.roleCard,
                pressed && styles.rolePressed,
              ]}
              onPress={() => router.push(role.route as any)}
            >
              <View style={styles.roleIcon}>
                <Ionicons name={role.icon} size={22} color="#176B3A" />
              </View>

              <View style={styles.roleText}>
                <Text style={styles.roleTitle}>{role.title}</Text>
                <Text style={styles.roleDescription}>{role.description}</Text>
              </View>

              <Ionicons name="chevron-forward" size={18} color="#9AA8A0" />
            </Pressable>
          ))}
        </View>

        {/* Trust chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {TRUST.map((item) => (
            <View key={item.label} style={styles.chip}>
              <Ionicons name={item.icon} size={15} color="#176B3A" />
              <Text style={styles.chipText}>{item.label}</Text>
            </View>
          ))}
        </ScrollView>

        {/* How it works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How it works</Text>

          <View style={styles.steps}>
            {STEPS.map((step, index) => (
              <View key={step.title} style={styles.stepRow}>
                <View style={styles.stepTrack}>
                  <View style={styles.stepDot}>
                    <Text style={styles.stepDotText}>{index + 1}</Text>
                  </View>
                  {index < STEPS.length - 1 && <View style={styles.stepLine} />}
                </View>

                <View style={styles.stepBody}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDescription}>
                    {step.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      
        {/* Latest properties */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Latest properties</Text>
              <Text style={styles.sectionSubtitle}>
                Freshly listed and ready to view
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => pressed && styles.pressed}
              onPress={() => router.push("/(public)/explore")}
            >
              <Text style={styles.seeAll}>See all →</Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#176B3A"
              style={{ marginVertical: 35 }}
            />
          ) : error ? (
            <View style={styles.messageBox}>
              <Ionicons name="cloud-offline-outline" size={26} color="#B42318" />
              <Text style={styles.errorText}>{error}</Text>
              <Text style={styles.messageHint}>
                Check your connection and try again.
              </Text>
            </View>
          ) : properties.length === 0 ? (
            <View style={styles.messageBox}>
              <Ionicons name="home-outline" size={26} color="#176B3A" />
              <Text style={styles.emptyTitle}>No properties available yet</Text>
              <Text style={styles.messageHint}>
                New listings will appear here when available.
              </Text>
            </View>
          ) : (
            <FlatList
              data={properties.slice(0, 8)}
              keyExtractor={(item) => item._id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.propertyList}
              ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
              renderItem={({ item }) => (
                <View style={styles.propertyCardWrapper}>
                  <PropertyCard property={item} />
                </View>
              )}
            />
          )}
        </View>


        {/* Bottom CTA */}
        <View style={styles.bottomCTA}>
          <Text style={styles.bottomTitle}>
            Your next move starts with the right property.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.bottomButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(public)/explore")}
          >
            <Text style={styles.bottomButtonText}>Browse properties</Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>GreenSpringHomes</Text>
          <Text style={styles.footerText}>
            Find properties. Discover possibilities.
          </Text>
          <Text style={styles.copyright}>
            © {new Date().getFullYear()} GreenSpringHomes
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: "#0F2A1D",
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  android: { elevation: 4 },
  default: {},
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F6F8F6",
    paddingTop: Platform.OS === "android" ? RNStatusBar.currentHeight ?? 24 : 0,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  pressed: {
    opacity: 0.85,
  },
  headerButtonText: {
    color: "#14532D",
    fontSize: 13,
    fontWeight: "700",
  },
header: {
  paddingHorizontal: 16,
  paddingVertical: 14,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
},
brandContainer: {
  flexDirection: "row",
  alignItems: "center",
  gap: 8,
  flexShrink: 1,   
  minWidth: 0,
},
logoImage: {
  width: 32,
  height: 32,
  borderRadius: 9,
},
logo: {
  color: "#0F2A1D",
  fontSize: 16,
  fontWeight: "800",
  letterSpacing: -0.3,
  flexShrink: 1,
},
logoAccent: {
  color: "#176B3A",
},
headerActions: {
  flexDirection: "row",
  alignItems: "center",
  gap: 6,
  flexShrink: 0, 
},
headerButton: {
  flexDirection: "row",
  alignItems: "center",
  gap: 5,
  backgroundColor: "#E3F1E8",
  paddingHorizontal: 12,
  paddingVertical: 9,
  borderRadius: 999,
},
joinButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 5,
  backgroundColor: "#14532D",
  paddingHorizontal: 12,
  paddingVertical: 9,
  borderRadius: 999,
},

joinButtonText: {
  color: "#FFFFFF",
  fontSize: 13,
  fontWeight: "700",
},
  /* Hero */

/* Hero */
hero: {
  marginHorizontal: 16,
  minHeight: 780,
  borderRadius: 28,
  overflow: "hidden",
  backgroundColor: "#000000",
  justifyContent: "center",
},

heroOverlay: {
  ...StyleSheet.absoluteFill,
  backgroundColor: "rgba(0,0,0,0.55)",
},

heroOverlayBottom: {
  position: "absolute",
  left: 0,
  right: 0,
  bottom: 0,
  height: "75%",
  backgroundColor: "rgba(0,0,0,0.30)",
},

heroContent: {
  paddingHorizontal: 20,
  paddingVertical: 38,
  zIndex: 2,
},

heroBadge: {
  flexDirection: "row",
  alignItems: "center",
  alignSelf: "flex-start",
  gap: 7,
  backgroundColor: "rgba(0,0,0,0.55)",
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.25)",
  borderRadius: 999,
  paddingHorizontal: 12,
  paddingVertical: 9,
},

heroBadgeText: {
  color: "#FFFFFF",
  fontSize: 11,
  fontWeight: "600",
  flexShrink: 1,
},

heroTitle: {
  color: "#FFFFFF",
  fontSize: 36,
  fontWeight: "800",
  lineHeight: 44,
  letterSpacing: -1,
  marginTop: 22,
},

heroTitleAccent: {
  color: "#4ADE80",
},

heroDescription: {
  color: "rgba(255,255,255,0.88)",
  fontSize: 14,
  lineHeight: 23,
  marginTop: 14,
},

/* Audience cards */
audienceCards: {
  gap: 10,
  marginTop: 25,
},

audienceCard: {
  flexDirection: "row",
  alignItems: "center",
  gap: 13,
  padding: 14,
  borderRadius: 17,
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.25)",
  backgroundColor: "rgba(255,255,255,0.13)",
},

audienceCardPressed: {
  backgroundColor: "rgba(255,255,255,0.25)",
},

audienceIcon: {
  width: 46,
  height: 46,
  borderRadius: 13,
  backgroundColor: "rgba(34,197,94,0.20)",
  alignItems: "center",
  justifyContent: "center",
},

audienceText: {
  flex: 1,
},

audienceTitle: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "700",
},

audienceDescription: {
  color: "#D1D5DB",
  fontSize: 12,
  marginTop: 3,
},

audienceCTA: {
  color: "#4ADE80",
  fontSize: 11,
  fontWeight: "700",
  marginTop: 6,
},

/* Trust points */
heroTrustPoints: {
  flexDirection: "row",
  flexWrap: "wrap",
  gap: 13,
  marginTop: 24,
},

heroTrustItem: {
  flexDirection: "row",
  alignItems: "center",
  gap: 6,
},

heroTrustText: {
  color: "#FFFFFF",
  fontSize: 11,
  fontWeight: "600",
},

  /* Role cards */
  rolesContainer: {
    marginHorizontal: 16,
    marginTop: -44,
    gap: 10,
  },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    ...cardShadow,
  },
  rolePressed: {
    backgroundColor: "#F1F7F3",
  },
  roleIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#E3F1E8",
    alignItems: "center",
    justifyContent: "center",
  },
  roleText: {
    flex: 1,
  },
  roleTitle: {
    color: "#14201A",
    fontSize: 15,
    fontWeight: "700",
  },
  roleDescription: {
    color: "#6B7A71",
    fontSize: 12.5,
    marginTop: 3,
  },

  /* Trust chips */
  chipRow: {
    paddingHorizontal: 16,
    paddingVertical: 22,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1EAE4",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipText: {
    color: "#264234",
    fontSize: 12.5,
    fontWeight: "600",
  },

  /* Sections */
  section: {
    paddingHorizontal: 20,
    marginTop: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  sectionTitle: {
    color: "#14201A",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    color: "#6B7A71",
    fontSize: 13,
    marginTop: 4,
  },
  seeAll: {
    color: "#176B3A",
    fontSize: 13,
    fontWeight: "700",
    paddingBottom: 3,
  },

  /* How it works */
  steps: {
    marginTop: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 4,
  },
  stepRow: {
    flexDirection: "row",
    gap: 14,
  },
  stepTrack: {
    alignItems: "center",
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#176B3A",
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  stepLine: {
    flex: 1,
    width: 2,
    backgroundColor: "#D5E6DB",
    marginVertical: 4,
  },
  stepBody: {
    flex: 1,
    paddingBottom: 20,
  },
  stepTitle: {
    color: "#14201A",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 4,
  },
  stepDescription: {
    color: "#6B7A71",
    fontSize: 13,
    marginTop: 3,
  },
  // lastes properties

    propertyList: {
      paddingVertical: 8,
      paddingRight: 20,
    },

    propertyCardWrapper: {
      width: 285,
    },

  /* Status boxes */
  messageBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 26,
    alignItems: "center",
    gap: 8,
  },
  errorText: {
    color: "#B42318",
    fontWeight: "700",
    textAlign: "center",
  },
  emptyTitle: {
    color: "#14201A",
    fontWeight: "700",
  },
  messageHint: {
    color: "#6B7A71",
    fontSize: 12.5,
    textAlign: "center",
  },

  /* Bottom CTA */
  bottomCTA: {
    marginHorizontal: 16,
    marginTop: 28,
    padding: 26,
    backgroundColor: "#0F2A1D",
    borderRadius: 24,
  },
  bottomTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  bottomButton: {
    backgroundColor: "#4ADE80",
    paddingVertical: 15,
    alignItems: "center",
    borderRadius: 999,
    marginTop: 20,
  },
  bottomButtonText: {
    color: "#0F2A1D",
    fontWeight: "800",
    fontSize: 14,
  },

  /* Footer */
  footer: {
    alignItems: "center",
    paddingVertical: 36,
  },
  footerLogo: {
    color: "#176B3A",
    fontSize: 17,
    fontWeight: "800",
  },
  footerText: {
    color: "#6B7A71",
    fontSize: 12,
    marginTop: 6,
  },
  copyright: {
    color: "#A6B2AB",
    fontSize: 11,
    marginTop: 16,
  },
});