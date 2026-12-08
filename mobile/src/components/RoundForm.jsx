import React, { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { launchImageLibrary } from 'react-native-image-picker';
import DateTimePicker from "@react-native-community/datetimepicker";
import Icon from "react-native-vector-icons/Ionicons";
import DraggableFlatList from "react-native-draggable-flatlist";

const RoundForm = ({ round, onChange }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [showDatePicker, setShowDatePicker] = useState(false);

    const pickImages = () => {
        launchImageLibrary(
            {
                mediaType: "photo",
                selectionLimit: 10
            },
            response => {
                if (response.assets) {
                    const updatedImages = [...round.images, ...response.assets];
                    onChange("images", updatedImages);
                }
            }
        );
    };
    const removeImage = index => {
        const updatedImages = round.images.filter((_, i) => i !== index);

        onChange("images", updatedImages);

        setActiveIndex(
            updatedImages.length === 0
                ? 0
                : Math.min(index, updatedImages.length - 1)
        );
    };

    return (
        <View style={styles.container}>
            {round.images.length === 0 ? (
                <View style={styles.preview_placeholder}>
                    <Icon name="image-outline" size={60} color="#777" />
                    <Text style={styles.preview_text}>No image selected</Text>
                </View>
            ) : (
                <Image
                    source={{ uri: round.images[activeIndex].uri }}
                    style={styles.preview}
                />
            )}
            <DraggableFlatList
                data={round.images}
                horizontal
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item, drag, isActive, getIndex }) => (
                    <Pressable
                        onLongPress={drag}
                        disabled={isActive}
                        onPress={() => setActiveIndex(getIndex())}
                        style={[styles.image_btn, activeIndex === getIndex() && styles.active_img_btn]}
                    >
                        <Pressable
                            style={styles.remove_btn}
                            onPress={() => removeImage(getIndex())}
                        >
                            <Icon name="close" size={16} color="white" />
                        </Pressable>
                        <Image source={{ uri: item.uri }} style={styles.image} />
                    </Pressable>
                )}
                onDragEnd={({ data, from, to }) => {
                    // setImages(data)
                    onChange("images", data)
                    if (activeIndex === from) {
                        setActiveIndex(to);
                    }
                }}
                ListFooterComponent={
                    <Pressable style={styles.add_image} onPress={pickImages}>
                        <Icon name="add" size={35} color="white" />
                    </Pressable>
                }
            />
            <Pressable
                style={styles.date_btn}
                onPress={() => setShowDatePicker(true)}
            >
                <Icon name="calendar-outline" size={20} color="#888" />

                <Text style={styles.date_text}>
                    {round.date
                        ? new Date(round.date).toLocaleDateString("en-IN")
                        : "Select round date (optional)"}
                </Text>
            </Pressable>

            {showDatePicker && (
                <DateTimePicker
                    value={round.date ? new Date(round.date) : new Date()}
                    mode="date"
                    maximumDate={new Date()}
                    onChange={(event, selectedDate) => {
                        setShowDatePicker(false);

                        if (selectedDate) {
                            onChange("date", selectedDate.toISOString());
                        }
                    }}
                />
            )}
            <TextInput
                placeholder="Title..."
                placeholderTextColor="#888"
                style={styles.input}
                value={round.title}
                onChangeText={(value) => onChange("title", value)}
            />
            <TextInput
                placeholder="Description..."
                placeholderTextColor="#888"
                style={styles.input}
                value={round.description}
                onChangeText={(value) => onChange("description", value)}
                multiline={true}
            />
        </View>
    )
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginBottom: 50,
        backgroundColor: "#000",
        gap: 15
    },
    preview: {
        width: "100%",
        height: 250,
        resizeMode: "cover"
    },
    preview_placeholder: {
        width: "100%",
        height: 250,
        backgroundColor: "#111",
        justifyContent: "center",
        alignItems: "center",
        borderBottomWidth: 1,
        borderColor: "#333"
    },
    preview_text: {
        color: "#777",
        marginTop: 10,
        fontSize: 16
    },
    remove_btn: {
        zIndex: 1,
        position: "absolute",
        top: 5,
        right: 5,
        backgroundColor: "black",
        borderRadius: 12,
        padding: 4
    },
    add_image: {
        marginRight: 10,
        width: 120,
        height: 120,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: "#555",
        justifyContent: "center",
        alignItems: "center",
    },
    date_btn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 12,
        borderBottomWidth: 1,
        borderColor: "#555",
    },
    date_text: {
        color: "#888",
        fontSize: 16,
    },
    input: {
        padding: 10,
        color: "white",
        fontSize: 16,
        borderBottomWidth: 1,
        borderColor: "#555",
        borderRadius: 10
    },
    image_btn: {
        marginRight: 10,
        width: 120,
        height: 120,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden"
    },
    active_img_btn: {
        borderWidth: 2,
        borderColor: "#1e90ff"
    },
    image: {
        width: "100%",
        height: "100%"
    },
})
export default RoundForm
