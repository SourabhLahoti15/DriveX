import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import CreateExperienceDetailScreen from "./CreateExperienceDetailScreen";
import CreateExperienceRoundScreen from "./CreateExperienceRoundScreen";

const Stack = createNativeStackNavigator();

const CreateExperienceScreen = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen
                name="CreateExperienceDetails"
                component={CreateExperienceDetailScreen}
            />

            <Stack.Screen
                name="CreateExperienceRounds"
                component={CreateExperienceRoundScreen}
            />
        </Stack.Navigator>
    )
}

export default CreateExperienceScreen
