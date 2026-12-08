import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View, ScrollView } from 'react-native'
import RoundForm from '../components/RoundForm'

const CreateExperienceScreen = () => {

    const [activeRound, setActiveRound] = useState(0);

    const [rounds, setRounds] = useState([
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

    const handlePost = () => {
        console.log("All rounds:", rounds);
    };

    return (
        <View style={styles.container}>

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
                style={styles.post_btn}
                onPress={handlePost}
            >
                <Text style={styles.post_text}>Post</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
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
    }
})

export default CreateExperienceScreen
