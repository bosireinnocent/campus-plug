import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Filter,
  Flame,
  Laugh,
  Heart,
  MessageCircle,
  Star,
} from "lucide-react-native";
import { Image } from "expo-image";

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all"); // all, trending, most_rated
  const [currentUser] = useState({ id: 1, campus_id: 1 }); // Mock user for now

  // Fetch posts
  const {
    data: posts = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["posts", currentUser.campus_id, filter],
    queryFn: async () => {
      const response = await fetch(
        `/api/posts?campus_id=${currentUser.campus_id}&filter=${filter}`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch posts");
      }
      const data = await response.json();
      return data.posts;
    },
  });

  // Rate post mutation
  const ratePostMutation = useMutation({
    mutationFn: async ({ post_id, rating }) => {
      const response = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUser.id, post_id, rating }),
      });
      if (!response.ok) {
        throw new Error("Failed to rate post");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: () => {
      Alert.alert("Error", "Failed to rate post");
    },
  });

  // React to post mutation
  const reactToPostMutation = useMutation({
    mutationFn: async ({ post_id, reaction_type }) => {
      const response = await fetch("/api/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUser.id,
          post_id,
          reaction_type,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to react to post");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: () => {
      Alert.alert("Error", "Failed to react to post");
    },
  });

  const handleRatePost = useCallback(
    (postId, rating) => {
      ratePostMutation.mutate({ post_id: postId, rating });
    },
    [ratePostMutation],
  );

  const handleReaction = useCallback(
    (postId, reactionType) => {
      reactToPostMutation.mutate({
        post_id: postId,
        reaction_type: reactionType,
      });
    },
    [reactToPostMutation],
  );

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - postDate) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const renderPost = (post) => (
    <View
      key={post.id}
      style={{
        backgroundColor: "#ffffff",
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      {/* Post Header */}
      <View
        style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}
      >
        {post.author_photo ? (
          <Image
            source={{ uri: post.author_photo }}
            style={{ width: 40, height: 40, borderRadius: 20 }}
            contentFit="cover"
          />
        ) : (
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#8B5CF6",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{ color: "#ffffff", fontWeight: "bold", fontSize: 16 }}
            >
              {post.author_name.charAt(0)}
            </Text>
          </View>
        )}
        <View style={{ marginLeft: 12, flex: 1 }}>
          <Text style={{ fontWeight: "600", fontSize: 16, color: "#111827" }}>
            {post.author_name}
          </Text>
          <Text style={{ color: "#6B7280", fontSize: 14 }}>
            {formatTimeAgo(post.created_at)} • {post.campus_name}
          </Text>
        </View>
        {post.average_rating > 0 && (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Star size={16} color="#F59E0B" fill="#F59E0B" />
            <Text
              style={{ marginLeft: 4, color: "#F59E0B", fontWeight: "600" }}
            >
              {post.average_rating.toFixed(1)}
            </Text>
          </View>
        )}
      </View>

      {/* Post Content */}
      <Text
        style={{
          fontSize: 16,
          lineHeight: 24,
          color: "#111827",
          marginBottom: 12,
        }}
      >
        {post.content}
      </Text>

      {/* Post Image */}
      {post.image_url && (
        <Image
          source={{ uri: post.image_url }}
          style={{
            width: "100%",
            height: 200,
            borderRadius: 8,
            marginBottom: 12,
          }}
          contentFit="cover"
        />
      )}

      {/* Reactions */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity
            onPress={() => handleReaction(post.id, "fire")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginRight: 16,
            }}
          >
            <Flame size={20} color="#EF4444" />
            <Text style={{ marginLeft: 4, color: "#6B7280" }}>
              {post.fire_count}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleReaction(post.id, "laugh")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginRight: 16,
            }}
          >
            <Laugh size={20} color="#F59E0B" />
            <Text style={{ marginLeft: 4, color: "#6B7280" }}>
              {post.laugh_count}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleReaction(post.id, "heart")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginRight: 16,
            }}
          >
            <Heart size={20} color="#EC4899" />
            <Text style={{ marginLeft: 4, color: "#6B7280" }}>
              {post.heart_count}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <MessageCircle size={20} color="#6B7280" />
            <Text style={{ marginLeft: 4, color: "#6B7280" }}>
              {post.comment_count}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Rating Stars */}
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {[1, 2, 3, 4, 5].map((rating) => (
            <TouchableOpacity
              key={rating}
              onPress={() => handleRatePost(post.id, rating)}
              style={{ marginLeft: 4 }}
            >
              <Star
                size={18}
                color="#F59E0B"
                fill={
                  rating <= (post.user_rating || 0) ? "#F59E0B" : "transparent"
                }
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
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
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 24, fontWeight: "bold", color: "#8B5CF6" }}>
            Campus Plug
          </Text>
          <TouchableOpacity>
            <Filter size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={{ flexDirection: "row", marginTop: 16 }}>
          {[
            { key: "all", label: "All" },
            { key: "trending", label: "Trending" },
            { key: "most_rated", label: "Top Rated" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: filter === tab.key ? "#8B5CF6" : "#F3F4F6",
                marginRight: 12,
              }}
            >
              <Text
                style={{
                  color: filter === tab.key ? "#ffffff" : "#6B7280",
                  fontWeight: "600",
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Posts Feed */}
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
        {error ? (
          <View style={{ padding: 20, alignItems: "center" }}>
            <Text style={{ color: "#EF4444", textAlign: "center" }}>
              Failed to load posts. Pull to refresh.
            </Text>
          </View>
        ) : posts.length === 0 ? (
          <View style={{ padding: 20, alignItems: "center" }}>
            <Text
              style={{ color: "#6B7280", textAlign: "center", fontSize: 16 }}
            >
              No posts yet. Be the first to share something!
            </Text>
          </View>
        ) : (
          posts.map(renderPost)
        )}
      </ScrollView>
    </View>
  );
}
