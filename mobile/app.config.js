const appJson = require("./app.json");

module.exports = {
  expo: {
    ...appJson.expo,
    name: "Swipe Jobs",
    slug: "swipe-jobs",
    scheme: "swipejobs",
    extra: {
      ...(appJson.expo.extra || {}),
      apiUrl: process.env.EXPO_PUBLIC_API_URL,
      googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    },
    android: {
      package: "com.swipejobs.app" // any unique id
    }
    
  },
};


// export default {
//   expo: {
//     name: "mobile",
//     slug: "mobile",
//     android: {
//       package: "com.swipejobs.app" // any unique id
//     }
//   }
// };