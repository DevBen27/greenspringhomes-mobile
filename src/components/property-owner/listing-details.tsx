
import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ListingDetailsProps {
  listingType: string;
  setListingType: (value: string) => void;
  price: string;
  setPrice: (value: string) => void;
  bedrooms: string;
  setBedrooms: (value: string) => void;
  bathrooms: string;
  setBathrooms: (value: string) => void;
  propertyType: string;
}

const ListingDetails = ({
  listingType,
  setListingType,
  price,
  setPrice,
  bedrooms,
  setBedrooms,
  bathrooms,
  setBathrooms,
  propertyType,
}: ListingDetailsProps) => {
  const hideRoomFields = ["land", "car", "other"].includes(propertyType);

  return (
    <View style={styles.container}>
      {/* SECTION HEADER */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="home-outline"
            size={23}
            color="#2563EB"
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.heading}>Listing Details</Text>

          <Text style={styles.subtitle}>
            Provide the important details about the property.
          </Text>
        </View>
      </View>

      {/* FORM FIELDS */}
      <View style={styles.form}>
        {/* LISTING TYPE */}
        <View style={styles.field}>
          <Text style={styles.label}>Listing Type</Text>

          <View style={styles.optionContainer}>
            {[
              { label: "For Rent", value: "rent" },
              { label: "For Sale", value: "sale" },
            ].map((item) => {
              const selected = listingType === item.value;

              return (
                <Pressable
                  key={item.value}
                  onPress={() => setListingType(item.value)}
                  style={[
                    styles.listingOption,
                    selected && styles.selectedListingOption,
                  ]}
                >
                  <View
                    style={[
                      styles.radioOuter,
                      selected && styles.radioSelected,
                    ]}
                  >
                    {selected && <View style={styles.radioInner} />}
                  </View>

                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.selectedOptionText,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* PRICE */}
        <View style={styles.field}>
          <Text style={styles.label}>Price</Text>

          <View style={styles.priceContainer}>
            <View style={styles.currencyContainer}>
              <Text style={styles.currencyText}>₦</Text>
            </View>

            <TextInput
              value={price}
              onChangeText={setPrice}
              placeholder="2,500,000"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              style={styles.priceInput}
            />
          </View>
        </View>

        {/* BEDROOMS */}
        {!hideRoomFields && (
          <View style={styles.field}>
            <Text style={styles.label}>Bedrooms</Text>

            <TextInput
              value={bedrooms}
              onChangeText={setBedrooms}
              placeholder="e.g. 3"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        )}

        {/* BATHROOMS */}
        {!hideRoomFields && (
          <View style={styles.field}>
            <Text style={styles.label}>Bathrooms / Toilets</Text>

            <TextInput
              value={bathrooms}
              onChangeText={setBathrooms}
              placeholder="e.g. 2"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        )}
      </View>
    </View>
  );
};

export default ListingDetails;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    overflow: "hidden",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
  },

  heading: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },

  subtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },

  form: {
    padding: 20,
    gap: 22,
  },

  field: {
    gap: 9,
  },

  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
  },

  optionContainer: {
    flexDirection: "row",
    gap: 12,
  },

  listingOption: {
    flex: 1,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 10,
  },

  selectedListingOption: {
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },

  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "#9CA3AF",
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: "#059669",
  },

  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#059669",
  },

  optionText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#4B5563",
  },

  selectedOptionText: {
    color: "#047857",
    fontWeight: "600",
  },

  priceContainer: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  currencyContainer: {
    width: 48,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRightWidth: 0,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },

  currencyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
  },

  priceInput: {
    flex: 1,
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
});
