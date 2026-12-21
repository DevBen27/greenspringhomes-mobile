
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface LocationProps {
  state: string;
  setState: (value: string) => void;
  city: string;
  setCity: (value: string) => void;
  area: string;
  setArea: (value: string) => void;
  address: string;
  setAddress: (value: string) => void;
}

const states = [
  { label: "Abia", value: "abia" },
  { label: "Adamawa", value: "adamawa" },
  { label: "Akwa Ibom", value: "akwa-ibom" },
  { label: "Anambra", value: "anambra" },
  { label: "Bauchi", value: "bauchi" },
  { label: "Bayelsa", value: "bayelsa" },
  { label: "Benue", value: "benue" },
  { label: "Borno", value: "borno" },
  { label: "Cross River", value: "cross-river" },
  { label: "Delta", value: "delta" },
  { label: "Ebonyi", value: "ebonyi" },
  { label: "Edo", value: "edo" },
  { label: "Ekiti", value: "ekiti" },
  { label: "Enugu", value: "enugu" },
  { label: "Abuja (FCT)", value: "fct" },
  { label: "Gombe", value: "gombe" },
  { label: "Imo", value: "imo" },
  { label: "Jigawa", value: "jigawa" },
  { label: "Kaduna", value: "kaduna" },
  { label: "Kano", value: "kano" },
  { label: "Katsina", value: "katsina" },
  { label: "Kebbi", value: "kebbi" },
  { label: "Kogi", value: "kogi" },
  { label: "Kwara", value: "kwara" },
  { label: "Lagos", value: "lagos" },
  { label: "Nasarawa", value: "nasarawa" },
  { label: "Niger", value: "niger" },
  { label: "Ogun", value: "ogun" },
  { label: "Ondo", value: "ondo" },
  { label: "Osun", value: "osun" },
  { label: "Oyo", value: "oyo" },
  { label: "Plateau", value: "plateau" },
  { label: "Rivers", value: "rivers" },
  { label: "Sokoto", value: "sokoto" },
  { label: "Taraba", value: "taraba" },
  { label: "Yobe", value: "yobe" },
  { label: "Zamfara", value: "zamfara" },
];

const Location = ({
  state,
  setState,
  city,
  setCity,
  area,
  setArea,
  address,
  setAddress,
}: LocationProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState("");

  const selectedState =
    states.find((item) => item.value === state)?.label ?? "";

  const filteredStates = states.filter((item) =>
    item.label.toLowerCase().includes(search.trim().toLowerCase())
  );

  const selectState = (value: string) => {
    setState(value);
    setModalVisible(false);
    setSearch("");
  };

  const renderTextField = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    placeholder: string
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        style={styles.input}
        autoCapitalize="words"
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* SECTION HEADER */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="location-outline"
            size={23}
            color="#EA580C"
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.heading}>Property Location</Text>

          <Text style={styles.subtitle}>
            Help people find your property.
          </Text>
        </View>
      </View>

      {/* FORM FIELDS */}
      <View style={styles.form}>
        {/* STATE */}
        <View style={styles.field}>
          <Text style={styles.label}>State</Text>

          <Pressable
            onPress={() => setModalVisible(true)}
            style={styles.selectButton}
          >
            <Text
              style={[
                styles.selectText,
                !selectedState && styles.placeholder,
              ]}
            >
              {selectedState || "Select state"}
            </Text>

            <Ionicons
              name="chevron-down"
              size={19}
              color="#6B7280"
            />
          </Pressable>
        </View>

        {/* CITY */}
        {renderTextField(
          "City",
          city,
          setCity,
          "e.g. Lagos"
        )}

        {/* AREA */}
        {renderTextField(
          "Area",
          area,
          setArea,
          "e.g. Lekki Phase 1"
        )}

        {/* ADDRESS */}
        {renderTextField(
          "Address",
          address,
          setAddress,
          "e.g. 15 Admiralty Way"
        )}
      </View>

      {/* STATE SELECTION MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setModalVisible(false);
          setSearch("");
        }}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              setModalVisible(false);
              setSearch("");
            }}
          />

          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Select State</Text>
                <Text style={styles.modalSubtitle}>
                  Choose the property's state.
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  setModalVisible(false);
                  setSearch("");
                }}
                style={styles.closeButton}
                hitSlop={8}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color="#374151"
                />
              </Pressable>
            </View>

            {/* SEARCH */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={19}
                color="#9CA3AF"
              />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search state..."
                placeholderTextColor="#9CA3AF"
                style={styles.searchInput}
                autoCapitalize="words"
                autoCorrect={false}
              />

              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={19}
                    color="#9CA3AF"
                  />
                </Pressable>
              )}
            </View>

            {/* STATES LIST */}
            <FlatList
              data={filteredStates}
              keyExtractor={(item) => item.value}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const selected = state === item.value;

                return (
                  <Pressable
                    onPress={() => selectState(item.value)}
                    style={[
                      styles.stateItem,
                      selected && styles.selectedStateItem,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stateText,
                        selected && styles.selectedStateText,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#059669"
                      />
                    )}
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>
                    No state found.
                  </Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Location;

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
    backgroundColor: "#FFF7ED",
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
    marginTop: 4,
    fontSize: 12,
    color: "#6B7280",
  },

  form: {
    padding: 20,
    gap: 20,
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
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  selectButton: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
  },

  selectText: {
    fontSize: 14,
    color: "#111827",
  },

  placeholder: {
    color: "#9CA3AF",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  modalBackdrop: {
    ...StyleSheet.absoluteFill,
  },

  modalContent: {
    height: "75%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  modalSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },

  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  searchContainer: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },

  stateItem: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },

  selectedStateItem: {
    backgroundColor: "#ECFDF5",
    borderRadius: 8,
  },

  stateText: {
    fontSize: 14,
    color: "#374151",
  },

  selectedStateText: {
    color: "#047857",
    fontWeight: "600",
  },

  emptyContainer: {
    paddingVertical: 30,
    alignItems: "center",
  },

  emptyText: {
    fontSize: 13,
    color: "#9CA3AF",
  },
});
