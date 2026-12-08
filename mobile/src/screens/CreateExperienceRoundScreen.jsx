import React, { useContext, useState } from 'react'
import { Pressable, StyleSheet, Text, View, ScrollView, Alert } from 'react-native'
import RoundForm from '../components/RoundForm'
import Icon from "react-native-vector-icons/Ionicons";
import { AuthContext } from '../context/AuthContext';
import BASE_URL from '../api/api';

const CreateExperienceRoundScreen = ({ route, navigation }) => {

    const { user, token } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);

    const { experienceDetail, savedRounds } = route.params;

    const [activeRound, setActiveRound] = useState(0);

    const [rounds, setRounds] = useState(
        savedRounds || [
            {
                title: "",
                description: "",
                date: null,
                images: [],
            },
        ]);

    const updateRound = (field, value) => {
        setRounds(prev =>
            prev.map((round, index) =>
                index === activeRound
                    ? { ...round, [field]: value }
                    : round
            )
        );
    };

    const addRound = () => {
        const newRound = {
            title: "",
            description: "",
            date: null,
            images: [],
        };
        setRounds(prev => [...prev, newRound]);
        setActiveRound(rounds.length);
    };

    const isFormValid = rounds.every(
        round =>
            round.title.trim().length > 0 &&
            round.description.trim().length > 0
    );

    const handlePost = async () => {
        if (!token) {
            Alert.alert("Login required", "Please login to post an experience.");
            return;
        }
        if (!isFormValid || loading) return;
        try {
            setLoading(true);
            const formData = new FormData();
            // experience detail
            if (experienceDetail.image) {
                const img = experienceDetail.image;
                formData.append("coverImage", {
                    uri: img.uri,
                    type: img.type || "image/jpeg",
                    name: img.fileName || "cover_image.jpg",
                });
            }
            formData.append("companyName", experienceDetail.companyName);
            formData.append("role", experienceDetail.role);
            formData.append("package", experienceDetail.package || "");
            formData.append("status", experienceDetail.status || "");
            formData.append("text", experienceDetail.text || "");
            // experience round
            rounds.forEach((round, roundIndex) => {
                round.images.forEach((img, imageIndex) => {
                    formData.append(`round${roundIndex + 1}_image${imageIndex + 1}`, {
                        uri: img.uri,
                        type: img.type || "image/jpeg",
                        name: img.fileName || `round${roundIndex + 1}_image${imageIndex + 1}.jpg`,
                    });
                });
            });
            const roundsData = rounds.map(({ images, ...round }) => round);
            formData.append("rounds", JSON.stringify(roundsData));

            const res = await fetch(`${BASE_URL}/api/experiences`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Failed to post experience");
            }
            navigation.navigate("Profile", {
                screen: "Experiences",
                userId: user._id,
            });
        } catch (error) {
            console.log("Post experience error:", error);
            Alert.alert("Error", error.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* header */}
            <View style={styles.header}>
                <Pressable
                    style={styles.back_btn}
                    onPress={() => {
                        navigation.popTo("CreateExperienceDetails", {
                            savedRounds: rounds,
                        });
                    }}
                >
                    <Icon name="arrow-back" size={22} color="white" />
                </Pressable>
                <Text style={styles.heading}>Experience Details</Text>
            </View>
            {/* Round selector */}
            <View style={styles.numbers}>
                {rounds.map((round, index) => (
                    <Pressable
                        key={index}
                        style={[
                            styles.number_btn,
                            activeRound === index && styles.active_number_btn
                        ]}
                        onPress={() => setActiveRound(index)}
                    >
                        <Text
                            style={[
                                styles.number_text,
                                activeRound === index && styles.active_number_text
                            ]}
                        >
                            {index + 1}
                        </Text>
                    </Pressable>
                ))}
                {/* Add Round Button */}
                <Pressable
                    style={styles.number_btn}
                    onPress={addRound}
                >
                    <Text style={styles.number_text}>+</Text>
                </Pressable>
            </View>
            {/* Scrollable form */}
            <ScrollView
                style={styles.form_scroll}
                contentContainerStyle={styles.form_content}
                keyboardShouldPersistTaps="handled"
            >
                <RoundForm
                    round={rounds[activeRound]}
                    onChange={updateRound}
                />
            </ScrollView>
            {/* Post button */}
            <Pressable
                style={[
                    styles.post_btn,
                    (!isFormValid || loading) && styles.disabled_btn
                ]}
                onPress={handlePost}
                disabled={!isFormValid || loading}
            >
                <Text style={styles.post_text}>{loading ? "Posting..." : "Post"}</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
        paddingVertical: 12,
        gap: 15,
    },
    back_btn: {
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 20,
        backgroundColor: "#222",
    },
    heading: {
        color: "white",
        fontSize: 16,
        fontWeight: "bold",
    },
    numbers: {
        flexDirection: "row",
        justifyContent: "center",
    },

    number_btn: {
        flex: 1,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ffffff50"
    },

    active_number_btn: {
        backgroundColor: "#ffffffa1"
    },

    number_text: {
        fontSize: 15,
        color: "#ffffff",
        fontWeight: "bold"
    },

    active_number_text: {
        fontSize: 15,
        color: "#000",
        fontWeight: "bold"
    },
    post_btn: {
        // position: "absolute",
        bottom: 15,
        left: 0,
        right: 0,
        marginHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 8,
        backgroundColor: "#1e90ff",
        alignItems: "center",
    },
    post_text: {
        color: "white",
        fontWeight: "bold",
        fontSize: 16
    },
    disabled_btn: {
        opacity: 0.5,
    },
})

export default CreateExperienceRoundScreen
