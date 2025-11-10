import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  User,
  Settings,
  Star,
  MessageCircle,
  TrendingUp,
  Shield,
  Bell,
  HelpCircle,
  LogOut,
  Edit3,
  Camera,
  MapPin,
} from "lucide-react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useUpload } from "@/utils/useUpload";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [upload, { loading: uploadLoading }] = useUpload();

  const [currentUser, setCurrentUser] = useState({
    id: 1,
    campus_id: 1,
    nickname: "John Doe",
    email: "john@berkeley.edu",
    profile_photo_url: null,
    is_anonymous: false,
  });

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Fetch user profile
  const { data: userProfile, isLoading } = useQuery({
    queryKey: ["user", currentUser.id],
    queryFn: async () => {
      const response = await fetch(`/api/users?userId=${currentUser.id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch user profile");
      }
      const data = await response.json();
      return data.user;
    },
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (updates) => {
      const response = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: currentUser.id, ...updates }),
      });
      if (!response.ok) {
        throw new Error("Failed to update profile");
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      setCurrentUser((prev) => ({ ...prev, ...data.user }));
      Alert.alert("Success", "Profile updated successfully!");
    },
    onError: () => {
      Alert.alert("Error", "Failed to update profile");
    },
  });

  const handleProfilePhotoUpdate = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "We need camera roll permissions to update your photo.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      try {
        const uploadResult = await upload({
          reactNativeAsset: {
            uri: result.assets[0].uri,
            name: result.assets[0].fileName || "profile.jpg",
            mimeType: result.assets[0].mimeType || "image/jpeg",
          },
        });

        if (uploadResult.error) {
          throw new Error(uploadResult.error);
        }

        updateProfileMutation.mutate({ profile_photo_url: uploadResult.url });
      } catch (error) {
        Alert.alert("Error", error.message || "Failed to upload photo");
      }
    }
  }, [upload, updateProfileMutation]);

  const handleEditNickname = useCallback(() => {
    Alert.prompt(
      "Edit Nickname",
      "Enter your new nickname:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Save",
          onPress: (nickname) => {
            if (nickname && nickname.trim()) {
              updateProfileMutation.mutate({ nickname: nickname.trim() });
            }
          },
        },
      ],
      "plain-text",
      currentUser.nickname,
    );
  }, [currentUser.nickname, updateProfileMutation]);

  const stats = {
    posts: 12,
    averageRating: 4.2,
    totalReactions: 89,
    weeklyRank: 5,
  };

  const menuItems = [
    {
      icon: Bell,
      title: "Notifications",
      subtitle: "Manage your notification preferences",
      action: () => {},
      rightComponent: (
        <Switch
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
          trackColor={{ false: "#D1D5DB", true: "#8B5CF6" }}
          thumbColor="#ffffff"
        />
      ),
    },
    {
      icon: Shield,
      title: "Privacy & Safety",
      subtitle: "Control your privacy settings",
      action: () => Alert.alert("Privacy", "Privacy settings coming soon!"),
    },
    {
      icon: HelpCircle,
      title: "Help & Support",
      subtitle: "Get help or report issues",
      action: () => Alert.alert("Help", "Support center coming soon!"),
    },
    {
      icon: Settings,
      title: "App Settings",
      subtitle: "Customize your app experience",
      action: () => Alert.alert("Settings", "App settings coming soon!"),
    },
  ];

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
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 24, fontWeight: "bold", color: "#8B5CF6" }}>
            Profile
          </Text>
          <TouchableOpacity>
            <Settings size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View
          style={{
            backgroundColor: "#ffffff",
            marginHorizontal: 16,
            marginTop: 16,
            borderRadius: 12,
            padding: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            onPress={handleProfilePhotoUpdate}
            style={{ position: "relative" }}
          >
            {currentUser.profile_photo_url ? (
              <Image
                source={{ uri: currentUser.profile_photo_url }}
                style={{ width: 80, height: 80, borderRadius: 40 }}
                contentFit="cover"
              />
            ) : (
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: "#8B5CF6",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ color: "#ffffff", fontWeight: "bold", fontSize: 32 }}
                >
                  {currentUser.nickname.charAt(0)}
                </Text>
              </View>
            )}
            <View
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                backgroundColor: "#8B5CF6",
                borderRadius: 12,
                padding: 4,
                borderWidth: 2,
                borderColor: "#ffffff",
              }}
            >
              <Camera size={12} color="#ffffff" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleEditNickname}
            style={{
              marginTop: 12,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text
              style={{ fontSize: 20, fontWeight: "bold", color: "#111827" }}
            >
              {currentUser.nickname}
            </Text>
            <Edit3 size={16} color="#6B7280" style={{ marginLeft: 8 }} />
          </TouchableOpacity>

          <View
            style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}
          >
            <MapPin size={14} color="#6B7280" />
            <Text style={{ color: "#6B7280", marginLeft: 4 }}>
              {userProfile?.campus_name || "University of California, Berkeley"}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View
          style={{
            backgroundColor: "#ffffff",
            marginHorizontal: 16,
            marginTop: 16,
            borderRadius: 12,
            padding: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 16,
            }}
          >
            Your Stats
          </Text>

          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <View style={{ alignItems: "center", flex: 1 }}>
              <MessageCircle size={24} color="#8B5CF6" />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#111827",
                  marginTop: 8,
                }}
              >
                {stats.posts}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>Posts</Text>
            </View>

            <View style={{ alignItems: "center", flex: 1 }}>
              <Star size={24} color="#F59E0B" />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#111827",
                  marginTop: 8,
                }}
              >
                {stats.averageRating}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>Avg Rating</Text>
            </View>

            <View style={{ alignItems: "center", flex: 1 }}>
              <TrendingUp size={24} color="#10B981" />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#111827",
                  marginTop: 8,
                }}
              >
                {stats.totalReactions}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>Reactions</Text>
            </View>

            <View style={{ alignItems: "center", flex: 1 }}>
              <TrendingUp size={24} color="#EC4899" />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#111827",
                  marginTop: 8,
                }}
              >
                #{stats.weeklyRank}
              </Text>
              <Text style={{ fontSize: 12, color: "#6B7280" }}>This Week</Text>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View
          style={{
            backgroundColor: "#ffffff",
            marginHorizontal: 16,
            marginTop: 16,
            borderRadius: 12,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={item.action}
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: 16,
                borderBottomWidth: index < menuItems.length - 1 ? 1 : 0,
                borderBottomColor: "#F3F4F6",
              }}
            >
              <item.icon size={24} color="#6B7280" />
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text
                  style={{ fontSize: 16, fontWeight: "600", color: "#111827" }}
                >
                  {item.title}
                </Text>
                <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 2 }}>
                  {item.subtitle}
                </Text>
              </View>
              {item.rightComponent || (
                <Text style={{ color: "#6B7280" }}>›</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={() =>
            Alert.alert("Logout", "Are you sure you want to logout?", [
              { text: "Cancel", style: "cancel" },
              {
                text: "Logout",
                style: "destructive",
                onPress: () => console.log("Logout"),
              },
            ])
          }
          style={{
            backgroundColor: "#ffffff",
            marginHorizontal: 16,
            marginTop: 16,
            borderRadius: 12,
            padding: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <LogOut size={20} color="#EF4444" />
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#EF4444",
              marginLeft: 12,
            }}
          >
            Logout
          </Text>
        </TouchableOpacity>

        {/* App Info */}
        <View
          style={{ alignItems: "center", marginTop: 24, paddingHorizontal: 16 }}
        >
          <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
            Campus Plug v1.0.0
          </Text>
          <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>
            Made with ❤️ for college students
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
