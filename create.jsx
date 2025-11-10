import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Camera,
  Image as ImageIcon,
  X,
  Send,
  User,
  UserX,
} from "lucide-react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import { useUpload } from "@/utils/useUpload";

export default function CreatePostScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [upload, { loading: uploadLoading }] = useUpload();

  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [currentUser] = useState({ id: 1, campus_id: 1, nickname: "John Doe" }); // Mock user

  // Create post mutation
  const createPostMutation = useMutation({
    mutationFn: async ({ content, image_url, is_anonymous }) => {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUser.id,
          campus_id: currentUser.campus_id,
          content,
          image_url,
          is_anonymous,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create post");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      setContent("");
      setSelectedImage(null);
      Alert.alert("Success", "Your plug has been posted!");
    },
    onError: (error) => {
      Alert.alert("Error", error.message);
    },
  });

  const handleImagePicker = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "We need camera roll permissions to add photos.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0]);
    }
  }, []);

  const handleCamera = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "We need camera permissions to take photos.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0]);
    }
  }, []);

  const handleRemoveImage = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const handlePost = useCallback(async () => {
    if (!content.trim()) {
      Alert.alert("Error", "Please write something to share!");
      return;
    }

    try {
      let imageUrl = null;

      if (selectedImage) {
        const uploadResult = await upload({
          reactNativeAsset: {
            uri: selectedImage.uri,
            name: selectedImage.fileName || "image.jpg",
            mimeType: selectedImage.mimeType || "image/jpeg",
          },
        });

        if (uploadResult.error) {
          throw new Error(uploadResult.error);
        }

        imageUrl = uploadResult.url;
      }

      createPostMutation.mutate({
        content: content.trim(),
        image_url: imageUrl,
        is_anonymous: isAnonymous,
      });
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to upload image");
    }
  }, [content, selectedImage, isAnonymous, upload, createPostMutation]);

  const isLoading = createPostMutation.isLoading || uploadLoading;

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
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
            <Text
              style={{ fontSize: 24, fontWeight: "bold", color: "#8B5CF6" }}
            >
              Share a Plug
            </Text>
            <TouchableOpacity
              onPress={handlePost}
              disabled={!content.trim() || isLoading}
              style={{
                backgroundColor:
                  content.trim() && !isLoading ? "#8B5CF6" : "#D1D5DB",
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Send size={16} color="#ffffff" />
              <Text
                style={{ color: "#ffffff", fontWeight: "600", marginLeft: 8 }}
              >
                {isLoading ? "Posting..." : "Post"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Anonymous Toggle */}
          <View
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
              >
                {isAnonymous ? (
                  <UserX size={24} color="#6B7280" />
                ) : (
                  <User size={24} color="#8B5CF6" />
                )}
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {isAnonymous
                      ? "Post Anonymously"
                      : `Post as ${currentUser.nickname}`}
                  </Text>
                  <Text
                    style={{ fontSize: 14, color: "#6B7280", marginTop: 2 }}
                  >
                    {isAnonymous
                      ? "Your identity will be hidden from other users"
                      : "Your name and profile will be visible"}
                  </Text>
                </View>
              </View>
              <Switch
                value={isAnonymous}
                onValueChange={setIsAnonymous}
                trackColor={{ false: "#D1D5DB", true: "#8B5CF6" }}
                thumbColor="#ffffff"
              />
            </View>
          </View>

          {/* Content Input */}
          <View
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 12,
              }}
            >
              What's happening on campus?
            </Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Share a confession, status update, or campus news..."
              placeholderTextColor="#9CA3AF"
              multiline
              style={{
                fontSize: 16,
                lineHeight: 24,
                color: "#111827",
                minHeight: 120,
                textAlignVertical: "top",
              }}
              maxLength={500}
            />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 12,
              }}
            >
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                {content.length}/500 characters
              </Text>
              {content.length > 450 && (
                <Text style={{ fontSize: 12, color: "#EF4444" }}>
                  {500 - content.length} remaining
                </Text>
              )}
            </View>
          </View>

          {/* Image Section */}
          {selectedImage ? (
            <View
              style={{
                backgroundColor: "#ffffff",
                borderRadius: 12,
                padding: 16,
                marginBottom: 16,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
              >
                <Text
                  style={{ fontSize: 16, fontWeight: "600", color: "#111827" }}
                >
                  Attached Image
                </Text>
                <TouchableOpacity
                  onPress={handleRemoveImage}
                  style={{
                    backgroundColor: "#FEE2E2",
                    padding: 8,
                    borderRadius: 20,
                  }}
                >
                  <X size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
              <Image
                source={{ uri: selectedImage.uri }}
                style={{ width: "100%", height: 200, borderRadius: 8 }}
                contentFit="cover"
              />
            </View>
          ) : (
            <View
              style={{
                backgroundColor: "#ffffff",
                borderRadius: 12,
                padding: 16,
                marginBottom: 16,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#111827",
                  marginBottom: 12,
                }}
              >
                Add a Photo (Optional)
              </Text>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={handleCamera}
                  style={{
                    flex: 1,
                    backgroundColor: "#F3F4F6",
                    padding: 16,
                    borderRadius: 8,
                    alignItems: "center",
                    borderWidth: 2,
                    borderColor: "#E5E7EB",
                    borderStyle: "dashed",
                  }}
                >
                  <Camera size={24} color="#6B7280" />
                  <Text
                    style={{
                      color: "#6B7280",
                      marginTop: 8,
                      textAlign: "center",
                    }}
                  >
                    Take Photo
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleImagePicker}
                  style={{
                    flex: 1,
                    backgroundColor: "#F3F4F6",
                    padding: 16,
                    borderRadius: 8,
                    alignItems: "center",
                    borderWidth: 2,
                    borderColor: "#E5E7EB",
                    borderStyle: "dashed",
                  }}
                >
                  <ImageIcon size={24} color="#6B7280" />
                  <Text
                    style={{
                      color: "#6B7280",
                      marginTop: 8,
                      textAlign: "center",
                    }}
                  >
                    Choose from Library
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Guidelines */}
          <View
            style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 12,
              padding: 16,
              borderLeftWidth: 4,
              borderLeftColor: "#F59E0B",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#92400E",
                marginBottom: 8,
              }}
            >
              Community Guidelines
            </Text>
            <Text style={{ fontSize: 14, color: "#92400E", lineHeight: 20 }}>
              • Keep it respectful and campus-appropriate{"\n"}• No hate speech,
              harassment, or bullying{"\n"}• Respect others' privacy and
              anonymity{"\n"}• Report inappropriate content to moderators
            </Text>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}
