import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    ScrollView,
    Image
} from "react-native";
import RNPickerSelect from "react-native-picker-select";
import { launchImageLibrary } from "react-native-image-picker";
import Icon from "react-native-vector-icons/Ionicons";

const CreateExperienceDetailScreen = ({ navigation, route }) => {
    const [image, setImage] = useState(null);
    const [companyName, setCompanyName] = useState("");
    const [role, setRole] = useState("");
    const [packageValue, setPackageValue] = useState("");
    const [status, setStatus] = useState(null);
    const [text, setText] = useState("");

    const pickImage = () => {
        launchImageLibrary(
            {
                mediaType: "photo",
                selectionLimit: 1,
            },
            response => {
                if (response.assets && response.assets.length > 0) {
                    setImage(response.assets[0]);
                }
            }
        );
    };

    const isFormValid =
        companyName.trim().length > 0 &&
        role.trim().length > 0;

    const handleFillRounds = () => {
        const experienceDetail = {
            image,
            companyName,
            role,
            package: packageValue,
            status,
            text,
        };
        navigation.navigate("CreateExperienceRounds", {
            experienceDetail,
            savedRounds: route.params?.savedRounds,
        });
    };

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.section_title}>
                    Experience Details
                </Text>

                {/* Cover Image */}
                <Text style={styles.label}>Cover Image (Optional)</Text>
                <Pressable style={styles.image_picker} onPress={pickImage}>
                    {image ? (
                        <Image
                            source={{ uri: image.uri }}
                            style={styles.cover_image}
                        />
                    ) : (
                        <View style={styles.image_placeholder}>
                            <Icon name="image-outline" size={30} color="#888" />
                            <Text style={styles.placeholder_text}>
                                Choose Cover Image
                            </Text>
                        </View>
                    )}
                </Pressable>

                {/* Company Name */}
                <Text style={styles.label}>Company Name *</Text>
                <TextInput
                    placeholder="e.g. Infosys"
                    placeholderTextColor="#888"
                    style={styles.input}
                    value={companyName}
                    onChangeText={setCompanyName}
                />

                {/* Role */}
                <Text style={styles.label}>Role *</Text>
                <TextInput
                    placeholder="e.g. Software Engineer"
                    placeholderTextColor="#888"
                    style={styles.input}
                    value={role}
                    onChangeText={setRole}
                />

                {/* Package */}
                <Text style={styles.label}>Package / Stipend (Optional)</Text>
                <TextInput
                    placeholder="e.g. 12 LPA, 30K/month, 1.2 CPA"
                    placeholderTextColor="#888"
                    style={styles.input}
                    value={packageValue}
                    onChangeText={setPackageValue}
                />

                {/* Status Dropdown */}
                <Text style={styles.label}>Status (Optional)</Text>
                <RNPickerSelect
                    value={status}
                    onValueChange={setStatus}
                    placeholder={{
                        label: "Select status (optional)",
                        value: null,
                    }}
                    items={[
                        { label: "Selected", value: "Selected" },
                        { label: "Pending", value: "Pending" },
                        { label: "Rejected", value: "Rejected" },
                    ]}
                    useNativeAndroidPickerStyle={false}
                    style={{
                        inputAndroid: styles.dropdown,
                        inputIOS: styles.dropdown,
                        placeholder: {
                            color: "#888",
                        },
                        iconContainer: styles.iconContainer,
                    }}
                    Icon={() => (
                        <Icon name="chevron-down" size={20} color="white" />
                    )}
                />

                {/* Overall Experience */}
                <Text style={styles.label}>Overall Experience (Optional)</Text>
                <TextInput
                    placeholder="Share your overall experience..."
                    placeholderTextColor="#888"
                    style={[styles.input, styles.description_input]}
                    value={text}
                    onChangeText={setText}
                    multiline
                    textAlignVertical="top"
                />
            </ScrollView>

            <Pressable
                style={[
                    styles.next_btn,
                    !isFormValid && styles.disabled_btn
                ]}
                onPress={handleFillRounds}
                disabled={!isFormValid}
            >
                <Text style={styles.next_text}>Next</Text>
            </Pressable>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
        padding: 15,
    },

    content: {
        paddingBottom: 20,
        gap: 15,
    },

    section_title: {
        color: "white",
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 5,
    },

    label: {
        color: "#ddd",
        fontSize: 14,
        fontWeight: "500",
        marginBottom: -8,
    },

    input: {
        padding: 12,
        backgroundColor: "#171717",
        color: "white",
        borderWidth: 1,
        borderColor: "#444",
        borderRadius: 10,
        fontSize: 15,
    },

    description_input: {
        height: 130,
        textAlignVertical: "top",
        paddingTop: 12,
    },

    // Cover image picker
    image_picker: {
        width: "100%",
        height: 180,
        backgroundColor: "#171717",
        borderWidth: 1,
        borderColor: "#444",
        borderRadius: 10,
        overflow: "hidden",
        borderStyle: "dashed",
    },

    cover_image: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
    },

    image_placeholder: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
    },

    placeholder_text: {
        color: "#888",
        fontSize: 14,
    },

    dropdown: {
        padding: 12,
        backgroundColor: "#171717",
        color: "white",
        borderWidth: 1,
        borderColor: "#444",
        borderRadius: 10,
        fontSize: 15,
    },

    iconContainer: {
        top: 15,
        right: 12,
    },

    // Next button
    next_btn: {
        backgroundColor: "#1e90ff",
        padding: 12,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10,
    },

    disabled_btn: {
        opacity: 0.5,
    },

    next_text: {
        color: "white",
        fontSize: 16,
        fontWeight: "bold",
    },
});

export default CreateExperienceDetailScreen;
