import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { Property } from "@/services/property-api";

/**
 * ------------------------------------------------------------------
 * FIELD MAPPING: the only place you may need to edit.
 * I couldn't see your Property type, so this reads common field names
 * defensively. Change the names below to match your API.
 * ------------------------------------------------------------------
 */
const DETAILS_ROUTE = (id: string) => `/property/${id}`; // <- set to your details route

function mapProperty(property: Property) {
  const p = property as any;

  const firstImage = p.images?.[0] ?? p.photos?.[0] ?? p.image ?? p.imageUrl;
  const imageUri: string | null =
    typeof firstImage === "string"
      ? firstImage
      : firstImage?.url ?? firstImage?.uri ?? null;

  const location: string =
    typeof p.location === "string"
      ? p.location
      : [p.address, p.city, p.state].filter(Boolean).join(", ");

  const rawPrice = Number(p.price ?? p.rent ?? p.amount);

  const period: string = p.rentPeriod ?? p.paymentPeriod ?? p.period ?? "";
  const periodLabel =
    period === "yearly" || period === "year" || period === "annually"
      ? "/yr"
      : period === "monthly" || period === "month"
      ? "/mo"
      : period
      ? `/${period}`
      : "";

  return {
    id: String(p._id),
    title: String(p.title ?? p.name ?? "Untitled property"),
    imageUri,
    location,
    price: Number.isFinite(rawPrice) ? rawPrice : null,
    periodLabel,
    type: String(p.propertyType ?? p.type ?? ""),
    bedrooms: p.bedrooms ?? p.beds ?? null,
    bathrooms: p.bathrooms ?? p.baths ?? null,
  };
}

function formatPrice(value: number) {
  return "₦" + Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function capitalize(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

type Props = {
  property: Property;
};

export default function PropertyCard({ property }: Props) {
  const [saved, setSaved] = useState(false);
  const item = mapProperty(property);

  const hasSpecs = item.bedrooms != null || item.bathrooms != null;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(DETAILS_ROUTE(item.id) as any)}
    >
      <View style={styles.imageWrap}>
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="home-outline" size={32} color="#9DB5A5" />
          </View>
        )}

        {item.type ? (
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{capitalize(item.type)}</Text>
          </View>
        ) : null}

        <Pressable
          hitSlop={8}
          style={styles.saveButton}
          onPress={() => setSaved((value) => !value)}
        >
          <Ionicons
            name={saved ? "heart" : "heart-outline"}
            size={17}
            color={saved ? "#E11D48" : "#14201A"}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        {item.price != null && (
          <Text style={styles.price} numberOfLines={1}>
            {formatPrice(item.price)}
            {item.periodLabel ? (
              <Text style={styles.period}>{item.periodLabel}</Text>
            ) : null}
          </Text>
        )}

        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>

        {item.location ? (
          <View style={styles.row}>
            <Ionicons name="location-outline" size={12} color="#6B7A71" />
            <Text style={styles.location} numberOfLines={1}>
              {item.location}
            </Text>
          </View>
        ) : null}

        {hasSpecs && (
          <View style={styles.specs}>
            {item.bedrooms != null && (
              <View style={styles.row}>
                <Ionicons name="bed-outline" size={13} color="#264234" />
                <Text style={styles.specText}>{item.bedrooms}</Text>
              </View>
            )}
            {item.bathrooms != null && (
              <View style={styles.row}>
                <Ionicons name="water-outline" size={13} color="#264234" />
                <Text style={styles.specText}>{item.bathrooms}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
  },
  pressed: {
    opacity: 0.88,
  },
  imageWrap: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#E3F1E8",
  },
  image: {
    width: "100%",
    aspectRatio: 1,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  typeBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  typeBadgeText: {
    color: "#14532D",
    fontSize: 10.5,
    fontWeight: "700",
  },
  saveButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.94)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingTop: 9,
    paddingHorizontal: 2,
    gap: 2,
  },
  price: {
    color: "#14201A",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  period: {
    color: "#6B7A71",
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    color: "#264234",
    fontSize: 13,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  location: {
    color: "#6B7A71",
    fontSize: 12,
    flexShrink: 1,
  },
  specs: {
    flexDirection: "row",
    gap: 12,
    marginTop: 3,
  },
  specText: {
    color: "#264234",
    fontSize: 12,
    fontWeight: "600",
  },
});