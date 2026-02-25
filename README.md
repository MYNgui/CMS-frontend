RUN THIS IF GOT DEPENDENCIES DUPLICATE:
pnpm dedupe

--ROOT--
npm install -g pnpm
mkdir shared
mkdir server
mkdir database
mkdir -p client/web


--Shared--
cd shared
npm init -y
npm install react
pnpm add react react-native
mkdir components
mkdir hooks
touch components/MapView.js
touch hooks/useLocation.js

  --Web--
  cd client/web
  npm create vite@latest . --template (select React -> Javascript + SWC)
  pnpm install
  pnpm add react-router-dom axios --save
  touch babel.config.js
  mklink /D C:\GTS\client\web\shared C:\GTS\shared
  pnpm add @mui/material @emotion/react @emotion/styled @mui/icons-material @mui/lab
  pnpm add formik yup
  npm install lucide-react
  npm install react-csv xlsx
  npm install jspdf jspdf-autotable
  npm install react-qr-barcode-scanner
  npm install leaflet axios react-leaflet@3.0.0
  npm install leaflet-control-geocoder
  npm install @react-three/fiber three @react-three/drei formik @react-three/cannon
  npm install @mui/x-data-grid
  npm install stylis stylis-plugin-rtl
  npm install @tanstack/react-table @tanstack/react-virtual
  npm install @react-pdf/renderer file-saver
  npm install path
  npm install @vitejs/plugin-react
  npm install react-router-dom@6.14.2 react-router@6.14.2
  npm install @emotion/cache
  npm install jwt-decode
  npm install framer-motion
  npm install dayjs
  npm install socket.io-client
  npm install pdfjs-dist
  npm install @tanstack/react-table




  --Mobile (--save to ensure dependencies install at project level, not at root level; sometime if something not working, remove --save and pnpm install again)--
  cd client
  npx @react-native-community/cli init mobile
  cd mobile
  rm tsconfig.json
  rm __tests__
  mv App.tsx App.js
  pnpm install --save (if anything add, just run this install command)
  pnpm add @react-native/gradle-plugin --save
  pnpm add @babel/runtime --save
  pnpm add @babel/plugin-transform-runtime --save
  pnpm add react-native-svg-transformer --save
  pnpm add @react-navigation/native react-native-vector-icons react-native-svg --save
  pnpm add @react-navigation/native-stack --save
  pnpm add react-native-gesture-handler --save
  pnpm add react-native-reanimated --save
  pnpm add react-native-screens react-native-safe-area-context --save
  pnpm add @react-native/codegen --save
  pnpm add jetifier --save
  pnpm add babel-jest --save
  pnpm add @react-native-async-storage/async-storage
  pnpm add @react-navigation/bottom-tabs
  pnpm add @react-navigation/drawer
  pnpm add react-native-paper
  npx react-native link react-native-vector-icons
  pnpm add metro-react-native-babel-preset

  /client/mobile/android/app/build.gradle, put below in 'dependencies':
  implementation project(':react-native-vector-icons')

  /client/mobile/android/settings.gradle, put below:
  include ':react-native-vector-icons'
  project(':react-native-vector-icons').projectDir = new File(rootProject.projectDir, '../node_modules/react-native-vector-icons/android')

  
  use this:
  pnpm install --shamefully-hoist



  IN CASE ANY ERROR, RUN THIS COMMAND TO CHECK:
  npx @react-native-community/cli doctor
  

--Server--
cd server
npm init -y
pnpm add express mysql2 cors dotenv
pnpm add -D nodemon
mkdir src
mkdir src/controllers
mkdir src/models
mkdir src/routes
touch server.js
touch db.js
touch .env
npm install bcryptjs
npm install jsonwebtoken
npm install multer
npm install nodemailer
npm install socket.io
npm install pdfkit


--Desktop App--
mkdir CMS-Desktop
cd CMS-Desktop
npm install electron electron-builder wait-on concurrently

copy frontend and backend folders to CMS-Desktop
in frontend/vite.config.ts, add:

base: "./", 

above 'plugin'


--Database--
cd database
npm init -y
mkdir migrations
touch schema.sql
touch seed.sql
touch .env
npm install knex mysql2 dotenv
npx knex init

Run below commands in MySQL Server:
CREATE DATABASE CMS;
CREATE DATABASE GTS;

RUN IF GOT ANY CHANGES ON DB: npx knex migrate:make create_users_table (after : is for naming only)
npx knex migrate:make {your_name}
RUN: npx knex migrate:latest

RUN IF NEED INSERT/UPDATE/DELETE ON DB: npx knex seed:make 01_cities
RUN: npx knex seed:run





🚀 Best Approach (Based on Your Setup, for android/ios API point to localhost)
Setup	                  Fix
Android Emulator	      Use 10.0.2.2
iOS Simulator	          Use 127.0.0.1 (or keep localhost)
Real Android Device	    Run adb reverse tcp:5000 tcp:5000