
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Headphones,
  ArrowLeft,
  Send,
  CheckCircle,
  AlertCircle,
  Clock,
  MessageSquare,
  RefreshCw,
  ChevronRight,
  X,
} from "lucide-react-native";
import axios from "axios";
import api from "../../services/api";

interface SupportTicket {
  _id: string;
  subject: string;
  category: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
}

interface SupportMessage {
  _id: string;
  ticket: string;
  sender: {
    _id: string;
    username: string;
    email: string;
  };
  senderRole: "user" | "support";
  message: string;
  createdAt: string;
}

interface SupportForm {
  subject: string;
  category: string;
  description: string;
}

const categories = [
  { value: "account", label: "Account & Profile" },
  { value: "property_listing", label: "Property Listing" },
  { value: "property_verification", label: "Property Verification" },
  { value: "payment", label: "Payments" },
  { value: "technical_issue", label: "Technical Issue" },
  { value: "other", label: "Other" },
];

const SupportPage = () => {
  const [form, setForm] = useState<SupportForm>({
    subject: "",
    category: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<SupportTicket | null>(null);

  const [error, setError] = useState("");

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] =
    useState<SupportTicket | null>(null);

  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [reply, setReply] = useState("");

  const [historyLoading, setHistoryLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);

  // Get API error message
  const getErrorMessage = (err: unknown, fallback: string) => {
    if (axios.isAxiosError(err)) {
      return err.response?.data?.message || fallback;
    }

    return fallback;
  };

  // Fetch ticket history
  const fetchTicketHistory = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setHistoryLoading(true);
      }

      const { data } = await api.get("/api/support/ticket-history");

      setTickets(data.tickets ?? []);
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Unable to retrieve your support tickets."
        )
      );
    } finally {
      setHistoryLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Load ticket history on mount
  useEffect(() => {
    void fetchTicketHistory();
  }, [fetchTicketHistory]);

  // Update form
  const updateForm = (name: keyof SupportForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit support ticket
  const handleSubmit = async () => {
    setError("");

    if (
      !form.subject.trim() ||
      !form.category ||
      !form.description.trim()
    ) {
      setError("Please complete all fields before submitting.");
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const { data } = await api.post("/api/support", {
        subject: form.subject.trim(),
        category: form.category,
        description: form.description.trim(),
      });

      setTicket(data.ticket);

      setForm({
        subject: "",
        category: "",
        description: "",
      });

      void fetchTicketHistory(true);
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Unable to submit your support request. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // View ticket conversation
  const handleViewTicket = async (selected: SupportTicket) => {
    setSelectedTicket(selected);
    setMessages([]);
    setReply("");
    setError("");

    try {
      setMessagesLoading(true);

      const { data } = await api.get(
        `/api/support/${selected._id}/messages`
      );

      setMessages(data.messages ?? []);
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Unable to load this conversation."
        )
      );
    } finally {
      setMessagesLoading(false);
    }
  };

  // Refresh selected conversation
  const handleRefreshConversation = async () => {
    if (!selectedTicket || messagesLoading) return;

    try {
      setMessagesLoading(true);
      setError("");

      const { data } = await api.get(
        `/api/support/${selectedTicket._id}/messages`
      );

      setMessages(data.messages ?? []);
    } catch (err: unknown) {
      setError(
        getErrorMessage(err, "Unable to refresh conversation.")
      );
    } finally {
      setMessagesLoading(false);
    }
  };

  // Send support message
  const handleSendMessage = async () => {
    if (
      !selectedTicket ||
      !reply.trim() ||
      sending ||
      messagesLoading ||
      selectedTicket.status === "closed" ||
      selectedTicket.status === "resolved"
    ) {
      return;
    }

    try {
      setSending(true);
      setError("");

      const { data } = await api.post(
        `/api/support/${selectedTicket._id}/messages`,
        {
          message: reply.trim(),
        }
      );

      const newMessage: SupportMessage = data.data;

      setMessages((previous) => [
        ...previous,
        newMessage,
      ]);

      setReply("");
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Unable to send your message."
        )
      );
    } finally {
      setSending(false);
    }
  };

  // Back to support form
  const handleBackToSupport = () => {
    setTicket(null);
    setError("");
  };

  // Close conversation
  const handleCloseConversation = () => {
    setSelectedTicket(null);
    setMessages([]);
    setReply("");
    setError("");
  };

  // Status formatting
  const getStatusLabel = (status: SupportTicket["status"]) => {
    switch (status) {
      case "in_progress":
        return "In Progress";
      case "resolved":
        return "Resolved";
      case "closed":
        return "Closed";
      default:
        return "Open";
    }
  };

  const getStatusColor = (status: SupportTicket["status"]) => {
    switch (status) {
      case "resolved":
        return {
          backgroundColor: "#DCFCE7",
          color: "#15803D",
        };
      case "closed":
        return {
          backgroundColor: "#F1F5F9",
          color: "#475569",
        };
      case "in_progress":
        return {
          backgroundColor: "#FEF3C7",
          color: "#B45309",
        };
      default:
        return {
          backgroundColor: "#DBEAFE",
          color: "#1D4ED8",
        };
    }
  };

  // Success screen after ticket submission
  if (ticket) {
    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.successContainer}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={handleBackToSupport}
            style={styles.backButton}
          >
            <ArrowLeft size={19} color="#64748B" />

            <Text style={styles.backButtonText}>
              Back to support
            </Text>
          </Pressable>

          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <CheckCircle size={38} color="#16A34A" />
            </View>

            <Text style={styles.successTitle}>
              Request submitted!
            </Text>

            <Text style={styles.successDescription}>
              Your support request has been received. Our team
              will review your issue and respond as soon as possible.
            </Text>

            <View style={styles.referenceCard}>
              <Text style={styles.referenceLabel}>
                TICKET REFERENCE
              </Text>

              <Text style={styles.referenceId}>
                {ticket._id}
              </Text>

              <View style={styles.awaitingRow}>
                <Clock size={16} color="#D97706" />

                <Text style={styles.awaitingText}>
                  Awaiting support response
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleBackToSupport}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>
                Submit another request
              </Text>
            </Pressable>

            <Text style={styles.successFooter}>
              You can check your ticket history to follow up
              on this request.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchTicketHistory(true)}
            colors={["#16A34A"]}
            tintColor="#16A34A"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Headphones size={25} color="#15803D" />
          </View>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>
              Help & Support
            </Text>

            <Text style={styles.headerSubtitle}>
              We're here to help you.
            </Text>
          </View>
        </View>

        {/* Support Form */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Submit a support request
          </Text>

          <Text style={styles.sectionDescription}>
            Describe the problem you're experiencing. Our
            support team will get back to you.
          </Text>

          {/* Subject */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Subject</Text>

            <TextInput
              value={form.subject}
              onChangeText={(value) =>
                updateForm("subject", value)
              }
              placeholder="What do you need help with?"
              placeholderTextColor="#94A3B8"
              maxLength={100}
              style={styles.input}
            />

            <Text style={styles.characterCount}>
              {form.subject.length}/100
            </Text>
          </View>

          {/* Category */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Issue category
            </Text>

            <Text style={styles.helperText}>
              Select the category that best describes your issue.
            </Text>

            <View style={styles.categoryGrid}>
              {categories.map((category) => {
                const active =
                  form.category === category.value;

                return (
                  <Pressable
                    key={category.value}
                    onPress={() =>
                      updateForm("category", category.value)
                    }
                    style={[
                      styles.formCategory,
                      active && styles.formCategoryActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.formCategoryText,
                        active && styles.formCategoryTextActive,
                      ]}
                    >
                      {category.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <View style={styles.descriptionHeader}>
              <Text style={styles.label}>
                Describe your issue
              </Text>

              <Text style={styles.characterCount}>
                {form.description.length}/3000
              </Text>
            </View>

            <TextInput
              value={form.description}
              onChangeText={(value) =>
                updateForm("description", value)
              }
              placeholder="Please provide as much detail as possible so we can assist you..."
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
              maxLength={3000}
              style={[styles.input, styles.descriptionInput]}
            />
          </View>

          {/* Error */}
          {error !== "" && !selectedTicket && (
            <View style={styles.errorBox}>
              <AlertCircle size={19} color="#DC2626" />

              <Text style={styles.errorText}>
                {error}
              </Text>

              <Pressable onPress={() => setError("")}>
                <X size={17} color="#DC2626" />
              </Pressable>
            </View>
          )}

          {/* Submit */}
          <Pressable
            onPress={handleSubmit}
            disabled={loading}
            style={[
              styles.primaryButton,
              loading && styles.disabledButton,
            ]}
          >
            {loading ? (
              <>
                <ActivityIndicator
                  color="#FFFFFF"
                  size="small"
                />

                <Text style={styles.primaryButtonText}>
                  Submitting request...
                </Text>
              </>
            ) : (
              <>
                <Send size={17} color="#FFFFFF" />

                <Text style={styles.primaryButtonText}>
                  Submit support request
                </Text>
              </>
            )}
          </Pressable>
        </View>

        {/* How it works */}
        <View style={styles.card}>
          <View style={styles.howHeader}>
            <MessageSquare size={23} color="#16A34A" />

            <Text style={styles.sectionTitle}>
              How it works
            </Text>
          </View>

          {[
            "Submit your issue with the necessary details.",
            "Our support team reviews your request.",
            "Receive a response through your support ticket.",
          ].map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>
                  {index + 1}
                </Text>
              </View>

              <Text style={styles.stepText}>
                {step}
              </Text>
            </View>
          ))}
        </View>

        {/* Customer Care */}
        <View style={styles.careCard}>
          <Headphones size={27} color="#FFFFFF" />

          <Text style={styles.careTitle}>
            Need assistance?
          </Text>

          <Text style={styles.careDescription}>
            Our team is ready to help with your GreenSpringHomes
            experience.
          </Text>

          <Text style={styles.careFooter}>
            GreenSpringHomes Customer Care
          </Text>
        </View>

        {/* Ticket History */}
        <View style={styles.card}>
          <View style={styles.historyHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>
                My Support Tickets
              </Text>

              <Text style={styles.sectionDescription}>
                View your support requests and responses.
              </Text>
            </View>

            <Pressable
              onPress={() => void fetchTicketHistory(true)}
              disabled={historyLoading || refreshing}
              style={styles.refreshButton}
            >
              <RefreshCw size={16} color="#15803D" />
            </Pressable>
          </View>

          {historyLoading ? (
            <View style={styles.historyLoading}>
              <ActivityIndicator color="#16A34A" />

              <Text style={styles.helperText}>
                Loading tickets...
              </Text>
            </View>
          ) : tickets.length === 0 ? (
            <Text style={styles.emptyText}>
              You haven't submitted any support tickets yet.
            </Text>
          ) : (
            tickets.map((item) => {
              const statusStyle = getStatusColor(item.status);

              return (
                <View
                  key={item._id}
                  style={styles.ticketItem}
                >
                  <View style={styles.ticketInfo}>
                    <Text style={styles.ticketSubject}>
                      {item.subject}
                    </Text>

                    <Text style={styles.ticketDate}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Text>

                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: statusStyle.backgroundColor },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: statusStyle.color },
                        ]}
                      >
                        {getStatusLabel(item.status)}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => void handleViewTicket(item)}
                    style={styles.viewConversationButton}
                  >
                    <Text style={styles.viewConversationText}>
                      View conversation
                    </Text>

                    <ChevronRight size={15} color="#FFFFFF" />
                  </Pressable>
                </View>
              );
            })
          )}
        </View>

        {/* Selected Conversation */}
        {selectedTicket && (
          <View style={styles.card}>
            {/* Conversation Header */}
            <View style={styles.conversationHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>
                  {selectedTicket.subject}
                </Text>

                <Text style={styles.ticketDate}>
                  {getStatusLabel(selectedTicket.status)}
                </Text>
              </View>

              <Pressable
                onPress={handleCloseConversation}
                style={styles.closeConversationButton}
              >
                <X size={21} color="#64748B" />
              </Pressable>
            </View>

            <Pressable
              onPress={() => void handleRefreshConversation()}
              disabled={messagesLoading}
              style={styles.refreshConversation}
            >
              <RefreshCw size={15} color="#15803D" />

              <Text style={styles.refreshConversationText}>
                Refresh conversation
              </Text>
            </Pressable>

            {/* Conversation Messages */}
            <View style={styles.messagesContainer}>
              {/* Original Ticket */}
              <View style={styles.userMessageRow}>
                <View style={styles.userMessage}>
                  <Text style={styles.userMessageLabel}>
                    You · Original request
                  </Text>

                  <Text style={styles.userMessageText}>
                    {selectedTicket.description}
                  </Text>
                </View>
              </View>

              {messagesLoading ? (
                <View style={styles.historyLoading}>
                  <ActivityIndicator color="#16A34A" />

                  <Text style={styles.helperText}>
                    Loading conversation...
                  </Text>
                </View>
              ) : (
                messages.map((item) => {
                  const isSupport =
                    item.senderRole === "support";

                  return (
                    <View
                      key={item._id}
                      style={[
                        styles.messageRow,
                        isSupport
                          ? styles.supportMessageRow
                          : styles.userMessageRow,
                      ]}
                    >
                      <View
                        style={[
                          styles.messageBubble,
                          isSupport
                            ? styles.supportMessage
                            : styles.userMessage,
                        ]}
                      >
                        <Text
                          style={[
                            styles.messageLabel,
                            isSupport
                              ? styles.supportMessageLabel
                              : styles.userMessageLabel,
                          ]}
                        >
                          {isSupport
                            ? "GreenSpringHomes Support"
                            : "You"}
                        </Text>

                        <Text
                          style={[
                            styles.messageText,
                            isSupport
                              ? styles.supportMessageText
                              : styles.userMessageText,
                          ]}
                        >
                          {item.message}
                        </Text>

                        <Text
                          style={[
                            styles.messageDate,
                            isSupport
                              ? styles.supportMessageDate
                              : styles.userMessageDate,
                          ]}
                        >
                          {new Date(item.createdAt).toLocaleString()}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* Conversation Error */}
            {error !== "" && selectedTicket && (
              <View style={styles.errorBox}>
                <AlertCircle size={17} color="#DC2626" />

                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            )}

            {/* Reply Form */}
            {selectedTicket.status === "closed" ||
            selectedTicket.status === "resolved" ? (
              <View style={styles.closedNotice}>
                <CheckCircle size={18} color="#15803D" />

                <Text style={styles.closedNoticeText}>
                  This ticket is {getStatusLabel(selectedTicket.status).toLowerCase()}.
                  Replies are no longer available.
                </Text>
              </View>
            ) : (
              <View style={styles.replyContainer}>
                <TextInput
                  value={reply}
                  onChangeText={setReply}
                  placeholder="Write a message..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  maxLength={3000}
                  textAlignVertical="top"
                  editable={!sending && !messagesLoading}
                  style={styles.replyInput}
                />

                <View style={styles.replyFooter}>
                  <Text style={styles.characterCount}>
                    {reply.length}/3000
                  </Text>

                  <Pressable
                    onPress={() => void handleSendMessage()}
                    disabled={
                      !reply.trim() ||
                      sending ||
                      messagesLoading
                    }
                    style={[
                      styles.sendButton,
                      (!reply.trim() || sending || messagesLoading) &&
                        styles.disabledButton,
                    ]}
                  >
                    {sending ? (
                      <ActivityIndicator
                        size="small"
                        color="#FFFFFF"
                      />
                    ) : (
                      <Send size={16} color="#FFFFFF" />
                    )}

                    <Text style={styles.sendButtonText}>
                      {sending ? "Sending..." : "Send message"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SupportPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 25,
    gap: 13,
  },

  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 13,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTextContainer: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#111827",
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    padding: 17,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },

  sectionDescription: {
    fontSize: 12,
    lineHeight: 20,
    color: "#64748B",
    marginTop: 7,
  },

  inputGroup: {
    marginTop: 23,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 9,
  },

  helperText: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 5,
  },

  input: {
    width: "100%",
    minHeight: 49,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 13,
    color: "#1F2937",
    backgroundColor: "#FFFFFF",
  },

  characterCount: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 7,
  },

  descriptionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  descriptionInput: {
    minHeight: 145,
    textAlignVertical: "top",
    lineHeight: 21,
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 12,
  },

  formCategory: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },

  formCategoryActive: {
    backgroundColor: "#DCFCE7",
    borderColor: "#16A34A",
  },

  formCategoryText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },

  formCategoryTextActive: {
    color: "#15803D",
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FEE2E2",
    marginTop: 18,
  },

  errorText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "#DC2626",
  },

  primaryButton: {
    minHeight: 51,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "#16A34A",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 11,
    marginTop: 23,
  },

  primaryButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  disabledButton: {
    opacity: 0.55,
  },

  howHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 22,
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 19,
  },

  stepNumber: {
    width: 29,
    height: 29,
    borderRadius: 20,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },

  stepNumberText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#15803D",
  },

  stepText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 20,
    color: "#64748B",
  },

  careCard: {
    backgroundColor: "#15803D",
    padding: 22,
    borderRadius: 17,
    marginBottom: 20,
  },

  careTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 15,
  },

  careDescription: {
    fontSize: 12,
    lineHeight: 20,
    color: "#DCFCE7",
    marginTop: 8,
  },

  careFooter: {
    fontSize: 11,
    color: "#BBF7D0",
    marginTop: 20,
  },

  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  refreshButton: {
    width: 38,
    height: 38,
    backgroundColor: "#DCFCE7",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  historyLoading: {
    alignItems: "center",
    paddingVertical: 25,
    gap: 10,
  },

  emptyText: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
    paddingVertical: 25,
  },

  ticketItem: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 12,
  },

  ticketInfo: {
    flex: 1,
  },

  ticketSubject: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },

  ticketDate: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 6,
  },

  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 9,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  viewConversationButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#16A34A",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 9,
  },

  viewConversationText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  conversationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  closeConversationButton: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  refreshConversation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-end",
    paddingVertical: 13,
  },

  refreshConversationText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#15803D",
  },

  messagesContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    gap: 15,
  },

  messageRow: {
    flexDirection: "row",
    width: "100%",
  },

  userMessageRow: {
    justifyContent: "flex-end",
  },

  supportMessageRow: {
    justifyContent: "flex-start",
  },

  messageBubble: {
    maxWidth: "88%",
    padding: 13,
    borderRadius: 15,
  },

  userMessage: {
    backgroundColor: "#16A34A",
    borderTopRightRadius: 3,
  },

  supportMessage: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 3,
    elevation: 1,
  },

  messageLabel: {
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 8,
  },

  userMessageLabel: {
    color: "#DCFCE7",
  },

  supportMessageLabel: {
    color: "#15803D",
  },

  messageText: {
    fontSize: 12,
    lineHeight: 20,
  },

  userMessageText: {
    color: "#FFFFFF",
  },

  supportMessageText: {
    color: "#374151",
  },

  messageDate: {
    fontSize: 9,
    marginTop: 10,
  },

  userMessageDate: {
    color: "#BBF7D0",
  },

  supportMessageDate: {
    color: "#9CA3AF",
  },

//   userMessage: {
//     backgroundColor: "#16A34A",
//     borderTopRightRadius: 3,
//   },

  replyContainer: {
    marginTop: 17,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },

  replyInput: {
    minHeight: 90,
    maxHeight: 150,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 11,
    padding: 12,
    fontSize: 13,
    color: "#374151",
    textAlignVertical: "top",
  },

  replyFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },

  sendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#16A34A",
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 9,
  },

  sendButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  closedNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#DCFCE7",
    padding: 13,
    borderRadius: 10,
    marginTop: 16,
  },

  closedNoticeText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 18,
    color: "#15803D",
  },

  successContainer: {
    flexGrow: 1,
    padding: 18,
    justifyContent: "center",
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 25,
  },

  backButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },

  successCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 23,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 50,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },

  successTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#111827",
    marginTop: 23,
  },

  successDescription: {
    fontSize: 12,
    lineHeight: 21,
    color: "#64748B",
    textAlign: "center",
    marginTop: 12,
  },

  referenceCard: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    borderRadius: 13,
    padding: 16,
    marginTop: 25,
  },

  referenceLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#94A3B8",
  },

  referenceId: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
    marginTop: 9,
  },

  awaitingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 17,
  },

  awaitingText: {
    fontSize: 12,
    color: "#D97706",
    fontWeight: "600",
  },

  successFooter: {
    fontSize: 11,
    lineHeight: 18,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 17,
  },
});
