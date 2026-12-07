import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View, } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { formatPrice, getPropertyById, getPropertyLocation, type Property, } from "@/services/property-api";
import { StatusBar } from "expo-status-bar";

export default function PropertyDetailsPage() {
  const { propertyId } = useLocalSearchParams<{
    propertyId: string;
  }>();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadProperty() {
      try {
        if (!propertyId) {
          throw new Error("Property ID is missing.");
        }

        const result = await getPropertyById(propertyId);

        if (mounted) {
          setProperty(result);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load property."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProperty();

    return () => {
      mounted = false;
    };
  }, [propertyId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#176B3A" />
        <Text style={styles.loadingText}>Loading property...</Text>
      </SafeAreaView>
    );
  }

  if (error || !property) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorTitle}>
          Property unavailable
        </Text>
        <Text style={styles.errorDescription}>
          {error || "This property could not be found."}
        </Text>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const ownerName = property.owner
    ? `${property.owner.firstname ?? ""} ${property.owner.lastname ?? ""}`.trim()
    : "";

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <Text style={styles.brand}>GreenSpringHomes</Text>
        </View>

        {property.images?.length ? (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
          >
            {property.images.map((image, index) => (
              <Image
                key={`${image.publicId ?? image.url}-${index}`}
                source={{ uri: image.url }}
                style={styles.heroImage}
                resizeMode="cover"
              />
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.heroImage, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>
              No property image available
            </Text>
          </View>
        )}

        <View style={styles.content}>
          <Text style={styles.price}>
            {formatPrice(property.price)}
          </Text>

          <Text style={styles.title}>{property.title}</Text>

          <Text style={styles.location}>
            📍 {getPropertyLocation(property)}
          </Text>

          <View style={styles.badges}>
            {!!property.propertyType && (
              <Text style={styles.badge}>
                {property.propertyType}
              </Text>
            )}
            {!!property.listingType && (
              <Text style={styles.badge}>
                {property.listingType}
              </Text>
            )}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>
            Property information
          </Text>

          <View style={styles.infoGrid}>
            {property.bedrooms !== undefined && (
              <View style={styles.infoItem}>
                <Text style={styles.infoValue}>
                  {property.bedrooms}
                </Text>
                <Text style={styles.infoLabel}>Bedrooms</Text>
              </View>
            )}

            {property.bathrooms !== undefined && (
              <View style={styles.infoItem}>
                <Text style={styles.infoValue}>
                  {property.bathrooms}
                </Text>
                <Text style={styles.infoLabel}>Bathrooms</Text>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Description</Text>

          <Text style={styles.description}>
            {property.description || "No description provided."}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Property location</Text>
          <Text style={styles.description}>
            {getPropertyLocation(property)}
          </Text>

          {ownerName ? (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Property owner</Text>
              <Text style={styles.ownerName}>{ownerName}</Text>

              {property.owner?.phoneNumber && (
                <Text style={styles.contact}>
                  Phone: {property.owner.phoneNumber}
                </Text>
              )}

              {property.owner?.whatsappNumber && (
                <Text style={styles.contact}>
                  WhatsApp: {property.owner.whatsappNumber}
                </Text>
              )}

              {!property.owner?.phoneNumber &&
                !property.owner?.whatsappNumber && (
                  <Text style={styles.description}>
                    Contact details are not publicly available.
                  </Text>
                )}
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#FFFFFF",
  },
  loadingText: {
    color: "#777777",
    marginTop: 12,
  },
  errorTitle: {
    color: "#17231B",
    fontSize: 20,
    fontWeight: "900",
  },
  errorDescription: {
    color: "#777777",
    textAlign: "center",
    marginTop: 8,
  },
  backButton: {
    backgroundColor: "#176B3A",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 9,
    marginTop: 20,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  topBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backText: {
    color: "#176B3A",
    fontWeight: "800",
  },
  brand: {
    color: "#176B3A",
    fontWeight: "900",
    fontSize: 14,
  },
  heroImage: {
    width: 390,
    height: 270,
    backgroundColor: "#F1F3F1",
  },
  imagePlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#777777",
  },
  content: {
    padding: 21,
  },
  price: {
    color: "#176B3A",
    fontSize: 25,
    fontWeight: "900",
  },
  title: {
    color: "#17231B",
    fontSize: 22,
    fontWeight: "900",
    marginTop: 10,
  },
  location: {
    color: "#777777",
    fontSize: 13,
    marginTop: 9,
  },
  badges: {
    flexDirection: "row",
    gap: 9,
    marginTop: 16,
  },
  badge: {
    color: "#176B3A",
    backgroundColor: "#EAF4ED",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "capitalize",
    overflow: "hidden",
  },
  divider: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginVertical: 23,
  },
  sectionTitle: {
    color: "#17231B",
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 14,
  },
  infoGrid: {
    flexDirection: "row",
    gap: 35,
  },
  infoItem: {
    minWidth: 75,
  },
  infoValue: {
    color: "#176B3A",
    fontSize: 22,
    fontWeight: "900",
  },
  infoLabel: {
    color: "#777777",
    fontSize: 11,
    marginTop: 4,
  },
  description: {
    color: "#666666",
    fontSize: 13,
    lineHeight: 23,
  },
  ownerName: {
    color: "#263C2D",
    fontWeight: "800",
    fontSize: 15,
  },
  contact: {
    color: "#555555",
    fontSize: 13,
    marginTop: 8,
  },
});
