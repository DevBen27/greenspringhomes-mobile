
import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface BasicInformationProps {
  title: string;
  setTitle: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  propertyType: string;
  setPropertyType: (value: string) => void;
}

const propertyTypes = [
  { label: "Apartment", value: "apartment" },
  { label: "House", value: "house" },
  { label: "Duplex", value: "duplex" },
  { label: "Bungalow", value: "bungalow" },
  { label: "Self Contained", value: "self-contained" },
  { label: "Estate", value: "estate" },
  { label: "Land", value: "land" },
  { label: "Office", value: "office" },
  { label: "Shop", value: "shop" },
  { label: "Other", value: "other" },
  { label: "Cars", value: "car" },
];

const BasicInformation = ({
  title,
  setTitle,
  description,
  setDescription,
  propertyType,
  setPropertyType,
}: BasicInformationProps) => {
  return (
    <View style={styles.container}>
      {/* SECTION HEADER */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="information-circle-outline"
            size={23}
            color="#059669"
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.heading}>Basic Information</Text>

          <Text style={styles.subtitle}>
            Tell potential tenants about your property.
          </Text>
        </View>
      </View>

      {/* FORM FIELDS */}
      <View style={styles.form}>
        {/* PROPERTY TITLE */}
        <View style={styles.field}>
          <Text style={styles.label}>Property Title</Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Modern 3 Bedroom Apartment in Lekki"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            autoCapitalize="sentences"
            returnKeyType="next"
          />

          <Text style={styles.helperText}>
            Use a clear title that describes the property.
          </Text>
        </View>

        {/* DESCRIPTION */}
        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>

          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the property, its condition, features, surroundings, accessibility, etc."
            placeholderTextColor="#9CA3AF"
            style={[styles.input, styles.textArea]}
            multiline
            textAlignVertical="top"
            autoCapitalize="sentences"
          />

          <Text style={styles.helperText}>
            Give potential tenants enough information to understand the property.
          </Text>
        </View>

        {/* PROPERTY TYPE */}
        <View style={styles.field}>
          <Text style={styles.label}>Property Type</Text>

          <View style={styles.optionsContainer}>
            {propertyTypes.map((item) => {
              const selected = propertyType === item.value;

              return (
                <View
                  key={item.value}
                  style={styles.optionWrapper}
                >
                  <Text
                    onPress={() => setPropertyType(item.value)}
                    style={[
                      styles.option,
                      selected && styles.selectedOption,
                      selected && styles.selectedOptionText,
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {!propertyType && (
            <Text style={styles.helperText}>
              Select property type.
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default BasicInformation;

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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 12,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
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

  input: {
    width: "100%",
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  textArea: {
    minHeight: 140,
    paddingTop: 14,
    lineHeight: 22,
  },

  helperText: {
    fontSize: 12,
    color: "#9CA3AF",
    lineHeight: 18,
  },

  optionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  optionWrapper: {
    overflow: "hidden",
    borderRadius: 10,
  },

  option: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
    color: "#4B5563",
    backgroundColor: "#FFFFFF",
  },

  selectedOption: {
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },

  selectedOptionText: {
    color: "#047857",
    fontWeight: "600",
  },
});
