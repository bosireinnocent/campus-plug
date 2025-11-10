import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  MapPin,
  Users,
  TrendingUp,
  ChevronRight,
} from "lucide-react-native";

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentUser] = useState({ id: 1, campus_id: 1 }); // Mock user

  // Fetch campuses
  const {
    data: campuses = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["campuses", searchQuery],
    queryFn: async () => {
      const searchParam = searchQuery
        ? `?search=${encodeURIComponent(searchQuery)}`
        : "";
      const response = await fetch(`/api/campuses${searchParam}`);
      if (!response.ok) {
        throw new Error("Failed to fetch campuses");
      }
      const data = await response.json();
      return data.campuses;
    },
  });

  const handleCampusPress = useCallback((campus) => {
    // In a real app, this would navigate to the campus feed
    console.log("Navigate to campus:", campus.name);
  }, []);

  const renderCampusCard = (campus) => {
    const isCurrentCampus = campus.id === currentUser.campus_id;

    return (
      <TouchableOpacity
        key={campus.id}
        onPress={() => handleCampusPress(campus)}
        style={{
          backgroundColor: "#ffffff",
          marginHorizontal: 16,
          marginBottom: 12,
          borderRadius: 12,
          padding: 16,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
          borderLeftWidth: isCurrentCampus ? 4 : 0,
          borderLeftColor: isCurrentCampus ? "#8B5CF6" : "transparent",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#111827",
                  flex: 1,
                }}
              >
                {campus.name}
              </Text>
              {isCurrentCampus && (
                <View
                  style={{
                    backgroundColor: "#EDE9FE",
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 12,
                    marginLeft: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: "#8B5CF6",
                    }}
                  >
                    Your Campus
                  </Text>
                </View>
              )}
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <MapPin size={16} color="#6B7280" />
              <Text style={{ marginLeft: 6, color: "#6B7280", fontSize: 14 }}>
                {campus.location}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Users size={16} color="#8B5CF6" />
                <Text
                  style={{
                    marginLeft: 6,
                    color: "#8B5CF6",
                    fontSize: 14,
                    fontWeight: "600",
                  }}
                >
                  {campus.active_users_count} active users
                </Text>
              </View>

              {!isCurrentCampus && (
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text
                    style={{ color: "#6B7280", fontSize: 14, marginRight: 4 }}
                  >
                    Explore
                  </Text>
                  <ChevronRight size={16} color="#6B7280" />
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const popularCampuses = campuses
    .filter((campus) => campus.id !== currentUser.campus_id)
    .sort((a, b) => b.active_users_count - a.active_users_count)
    .slice(0, 3);

  const otherCampuses = campuses.filter(
    (campus) =>
      campus.id !== currentUser.campus_id &&
      !popularCampuses.find((p) => p.id === campus.id),
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 16,
          paddingBottom: 16,
          backgroundColor: "#ffffff",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            color: "#8B5CF6",
            marginBottom: 16,
          }}
        >
          Discover Campuses
        </Text>

        {/* Search Bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F3F4F6",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}
        >
          <Search size={20} color="#6B7280" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search universities..."
            placeholderTextColor="#9CA3AF"
            style={{
              flex: 1,
              marginLeft: 12,
              fontSize: 16,
              color: "#111827",
            }}
          />
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
      >
        {/* Current Campus */}
        {campuses.find((c) => c.id === currentUser.campus_id) && (
          <>
            <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
              <Text
                style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
              >
                Your Campus
              </Text>
            </View>
            {renderCampusCard(
              campuses.find((c) => c.id === currentUser.campus_id),
            )}
          </>
        )}

        {/* Popular Campuses */}
        {popularCampuses.length > 0 && (
          <>
            <View
              style={{ paddingHorizontal: 16, marginTop: 24, marginBottom: 12 }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TrendingUp size={20} color="#F59E0B" />
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "bold",
                    color: "#111827",
                    marginLeft: 8,
                  }}
                >
                  Most Active Campuses
                </Text>
              </View>
            </View>
            {popularCampuses.map(renderCampusCard)}
          </>
        )}

        {/* All Other Campuses */}
        {otherCampuses.length > 0 && (
          <>
            <View
              style={{ paddingHorizontal: 16, marginTop: 24, marginBottom: 12 }}
            >
              <Text
                style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
              >
                All Universities
              </Text>
            </View>
            {otherCampuses.map(renderCampusCard)}
          </>
        )}

        {/* Empty State */}
        {error ? (
          <View style={{ padding: 20, alignItems: "center" }}>
            <Text style={{ color: "#EF4444", textAlign: "center" }}>
              Failed to load campuses. Pull to refresh.
            </Text>
          </View>
        ) : campuses.length === 0 && !isLoading ? (
          <View style={{ padding: 20, alignItems: "center" }}>
            <Search size={48} color="#D1D5DB" />
            <Text
              style={{
                color: "#6B7280",
                textAlign: "center",
                fontSize: 16,
                marginTop: 12,
              }}
            >
              {searchQuery ? "No campuses found" : "No campuses available"}
            </Text>
            {searchQuery && (
              <Text
                style={{
                  color: "#9CA3AF",
                  textAlign: "center",
                  fontSize: 14,
                  marginTop: 4,
                }}
              >
                Try a different search term
              </Text>
            )}
          </View>
        ) : null}

        {/* Info Card */}
        <View
          style={{
            backgroundColor: "#EDE9FE",
            marginHorizontal: 16,
            marginTop: 24,
            borderRadius: 12,
            padding: 16,
            borderLeftWidth: 4,
            borderLeftColor: "#8B5CF6",
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#6B46C1",
              marginBottom: 8,
            }}
          >
            Explore Other Communities
          </Text>
          <Text style={{ fontSize: 14, color: "#6B46C1", lineHeight: 20 }}>
            Discover what's happening at universities across the country. Each
            campus has its own unique community and trending topics.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
