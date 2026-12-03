
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { ImageUploader, ImageUploaderHandles } from './components/ImageUploader';
import { AdvancedControls } from './components/AdvancedControls';
import { separateOutfitFromImage, generateFashionImage, generateSketchesFromModel, generatePatternModels, generateMarkerLayout, calculateConsumption } from './services/geminiService';
import { CircularProgress } from './components/CircularProgress';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { Accordion } from './components/Accordion';
import type { CustomizationState, ConsumptionInputs, ConsumptionResult, GeneratedPatterns, FabricEstimates, MarkerLayoutInputs, MarkerLayoutResult, GarmentSize, PatternInputs, ControlOption, TransformedControlOption } from './types';
import { controlOptions as controlOptionsData } from './constants';


// --- I18N and Language Data ---
const languages: Record<string, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  ja: '日本語',
  ko: '한국어',
  zh: '中文',
};

const translations: Record<string, Record<string, string>> = {
  en: {
      // General UI
      headerTitle: 'Fashion Studio',
      processing: 'Processing...',
      errorPrefix: 'Error: ',
      toggleTheme: 'Toggle theme',
      selectLanguage: 'Select language',
      
      // Main Sections
      originalModel: '1. Original Model',
      separateOutfit: 'Separate Outfit',
      separating: 'Separating...',
      useAsNewModel: 'Use as New Model',
      
      separatedOutfit: '2. Separated Outfit',
      separatingOutfit: 'Separating outfit...',
      outfitPlaceholder: 'Outfit will appear here after separation.',
      uploadOutfit: 'Or Upload Outfit',
      
      newModel: 'New Model',
      generateImages: '✨ Generate Images',
      generatingMessage: 'Generating fashion concepts... This may take a minute.',
      
      generatedConcepts: '4. Generated Concepts',
      conceptsPlaceholder: 'Your generated images will appear here.',
      
      fashionFlatSketch: '5. Fashion Flat Sketch',
      sourceConcept: 'Source Concept',
      
      patternLayoutTitle: '6. Pattern Model & Layout',
      patternModelAccordion: '6.1 Pattern Model',
      markerLayoutAccordion: '6.2 Marker Making / Fabric Marker Layout',
      consumptionAccordion: '6.3 Fabric Consumption Calculation',

      // Image Actions
      uploadImage: 'Upload Image',
      changeImage: 'Change Image',
      clearImage: 'Clear Image',
      downloadOutfit: 'Download Outfit',
      changeOutfit: 'Change Outfit',
      clearOutfit: 'Clear Outfit',
      deleteConcept: 'Delete Concept',
      previewImage: 'Preview Image',
      downloadImage: 'Download Image',
      previousImage: 'Previous Image',
      nextImage: 'Next Image',

      // Sketching & Patterning Actions
      flatSketch: 'Flat Sketch',
      sketching: 'Sketching...',
      pattern: 'Pattern',
      patterning: 'Patterning...',
      
      // Sketch & Pattern Types
      technicalDrawing: 'Technical Drawing',
      fashionIllustration: 'Fashion Illustration',
      basePatterns: 'Base Patterns',
      gradingPatterns: 'Grading Patterns (by Size)',
      fabricUsage: 'Fabric Usage per Size',
      
      // Marker Layout
      markerLayoutDesc: "This section generates an optimized 2D layout (marker or 'giác sơ đồ') of all pattern pieces on the specified fabric dimensions. The goal is to minimize waste by arranging pieces as closely as possible.",
      fabricInputs: 'Fabric Inputs',
      fabricWidth: 'Fabric Width (m)',
      fabricLength: 'Fabric Length (m)',
      generateLayout: 'Generate Layout',
      generating: 'Generating...',
      optimizedLayout: 'Optimized Layout',
      
      // Consumption Calculation
      fabricProductionGoals: 'Fabric & Production Goals',
      qtyS: 'Qty Size S',
      qtyM: 'Qty Size M',
      qtyL: 'Qty Size L',
      qtyXL: 'Qty Size XL',
      qtyXXL: 'Qty Size XXL',
      referenceModel: 'Reference Model (Wearing Size M)',
      height: 'Height',
      weight: 'Weight',
      bust: 'Bust',
      waist: 'Waist',
      hips: 'Hips',
      sleeveLen: 'Sleeve Len.',
      garmentLen: 'Garment Len.',
      estFabricS: 'Est. Fabric/S',
      lossRateFactors: 'Loss Rate Factors',
      lossShrinkage: 'Shrinkage/Wash',
      lossDefects: 'Fabric Defects',
      lossSpreading: 'Spreading Loss',
      calculateConsumption: 'Calculate Consumption',
      calculating: 'Calculating...',
      calculationOutput: 'Calculation Output',
      achievedProduction: 'Achieved Production',
      byGarmentDesc: '(Products follow sets, collections, or individual components as selected during Patterning)',
      fabricSummary: 'Fabric Summary',
      surplusProduction: 'Surplus Production Estimate',
      surplusDesc: 'Estimate how many more products can be produced, optimized by size to minimize waste.',
      
      // Pattern Modal
      patternModalTitle: 'Model Measurements (Size M)',
      garmentType: 'Garment Type (Select one or more)',
      provideInfo: 'Provide more information about the product',
      provideInfoPlaceholder: "e.g., 'The fabric is stretchy jersey', 'Add a side zipper', etc.",
      cancel: 'Cancel',
      close: 'Close',
      patternNow: 'Pattern Now',
      
      // Advanced Controls
      advancedCustomizations: 'Advanced Customizations',
      materialAndStyle: 'Material & Style',
      replaceOutfitMaterial: 'Replace Outfit Material',
      recolorOutfit: 'Recolor Outfit',
      uploadMaterial: 'Upload Material',
      clearMaterial: 'Clear Material',
      selectColor: 'Select color',
      imageComposition: 'Image & Composition',
      imageQualityDetails: 'Image Quality & Details',
      modelPoseEmotion: 'Model Pose & Emotion',
      sceneEnvironment: 'Scene & Environment',
      appearanceStyling: 'Appearance & Styling',
      accessoriesGarments: 'Accessories & Garments',
      prompt: 'Prompt',
      promptPlaceholder: 'e.g., Make the model wear a futuristic helmet.',
      uploadBackground: 'Upload Background',
      clearBackground: 'Clear Background',
      
      // Control Option Labels
      imageType: 'Image Type',
      pose: 'Pose',
      handPose: 'Hand Pose',
      handsHoldingObject: 'Hands holding Object',
      emotion: 'Emotion',
      makeUpModel: 'Make Up Model',
      background: 'Background',
      weather: 'Weather',
      timing: 'Timing',
      lighting: 'Lighting',
      lightingBalance: 'Lighting Balance',
      neckAccessories: 'Neck Accessories',
      handAccessories: 'Hand Accessories',
      footAccessories: 'Foot Accessories',
      hairAccessories: 'Hair Accessories',
      earAccessories: 'Ear Accessories',
      sleeveLength: 'Sleeve Length',
      garmentLength: 'Garment Length',
      decorAccessories: 'Decor Accessories',
      hairColor: 'Hair Color',
      hairStyle: 'Hair Style',
      gazeDirection: 'Gaze Direction',
      cameraAngle: 'Camera Angle',
      aspectRatio: 'Aspect Ratio',
      specialEffects: 'Special Effects',
      imageQuality: 'Image Quality',
      
      // Option Keys
      none: 'None',
      random: 'Random',
      default: 'Default',
      portrait: 'Portrait',
      full_body: 'Full body',
      street_style: 'Street style',
      lookbook: 'Lookbook',
      studio: 'Studio',
      close_up: 'Close-up',
      medium_shot_half_body: 'Medium shot / Half body',
      three_quarter_shot: 'Three-quarter shot (3/4 body)',
      detail_shot: 'Detail shot',
      flat_lay: 'Flat lay',
      editorial_shot: 'Editorial shot',
      catalog_ecommerce_shot: 'Catalog / E-commerce shot',
      runway_shot: 'Runway shot',
      candid_shot: 'Candid shot',
      high_fashion_shot: 'High fashion shot',
      lifestyle_shot: 'Lifestyle shot',
      cinematic_shot: 'Cinematic shot',
      monochrome_bw_shot: 'Monochrome / Black & White shot',
      avant_garde_shot: 'Avant-garde shot',
      standing_straight: 'Standing straight',
      standing: 'Standing',
      walking: 'Walking',
      running: 'Running',
      sitting: 'Sitting',
      sitting_straight: 'Sitting straight',
      one_leg_over_bench: 'One leg over bench/chair',
      side_sitting: 'Side sitting',
      ground_sitting: 'Ground sitting',
      reclining_pose: 'Reclining pose',
      bent_knees: 'Bent knees',
      one_leg_extended_one_bent: 'One leg extended, one bent',
      leg_pop: 'Leg pop',
      high_knee: 'High knee',
      overlapping_legs: 'Overlapping legs',
      wide_stance: 'Wide stance',
      legs_together_tiptoe: 'Legs together tiptoe',
      leaning: 'Leaning',
      crossed_legs: 'Crossed legs',
      weight_on_one_leg: 'Weight on one leg',
      crossed_legs_standing: 'Crossed legs standing',
      lying_down: 'Lying down',
      crouching_squatting: 'Crouching / Squatting pose',
      hands_over_head: 'hands over head',
      one_hand_over_head: 'one hands over head',
      stand_in_front_of_mirror: 'stand in front of the mirror',
      stretching_pose: 'Stretching pose',
      mid_step: 'Mid-step',
      dynamic: 'Dynamic',
      dynamic_stride: 'Dynamic stride',
      jumping: 'jumping',
      turning: 'Turning',
      spin: 'spin',
      casual_feminine_leg_cross: 'casual feminine leg cross',
      one_leg_slightly_forward: 'One leg slightly forward',
      one_leg_bent: 'One leg bent',
      lean_against_the_wall: 'lean against the wall',
      based_on: 'based on',
      based: 'based',
      lying_on_back: 'Lying on the Back',
      hands_relaxed: 'hands relaxed',
      hands_clasped_in_front: 'Hands gently clasped in front of body',
      relaxed_pose: 'Relaxed Pose',
      crossed_legs_relaxed_arms: 'Crossed legs with relaxed arms',
      hands_framing_face: 'Hands Framing the Face',
      three_quarter_angle: '3/4 angle',
      one_hand_on_waist: 'one hand on waist',
      confident_stance: 'confident stance',
      holding_lapel: 'Holding the lapel of blazer slightly',
      one_knee_bent: 'One Knee Bent',
      hair_spread_out: 'Hair Spread Out',
      propped_on_elbows: 'Propped on Elbows',
      looking_back_over_shoulder: 'Looking Back Over Shoulder',
      legs_bent_upward: 'Legs Bent Upward',
      classic_side_pose: 'Classic Side Pose',
      hand_on_face_neck: 'Hand on Face / Neck',
      curled_pose: 'Curled Pose',
      supported_by_arm: 'Supported by Arm',
      on_sofa_chaise: 'On the Sofa / Chaise',
      crossed_legs_recline: 'Crossed Legs Recline',
      diagonal_body_line: 'Diagonal Body Line',
      upside_down_pose: 'Upside Down Pose',
      floor_fashion_pose: 'Floor Fashion Pose',
      group_lying_pose: 'Group Lying Pose',
      starfish: 'Starfish',
      soldier: 'Soldier',
      prone_position: 'Prone Position',
      side_sleeping: 'Side Sleeping',
      fetal_position: 'Fetal Position',
      log_position: 'Log Position',
      yearner_position: 'Yearner Position',
      reclined_semi_fowler: 'Reclined / Semi-Fowler',
      spooning: 'Spooning',
      tangled_position: 'Tangled Position',
      couple_face_to_face: 'Couple Face-to-Face',
      lying_on_stomach_legs_bent: 'lying on stomach, legs bent upward',
      lying_on_side_facing_window: 'lying on her side, facing the window',
      lying_on_stomach_chin_on_hand: 'lying on stomach with legs stretched, chin resting on hand',
      kneeling_on_bed_tying_hair: 'kneeling on bed, tying her hair',
      lying_on_back_hand_covering_eyes: 'lying on back, hand covering eyes',
      wrapped_in_sheets_sitting_with_breakfast: 'wrapped in sheets, sitting with breakfast on bed',
      lying_on_side_with_flowers: 'lying on her side with flowers around',
      lying_on_stomach_with_camera: 'lying on stomach with camera in hand',
      reclining_upright_on_bed_in_red_dress: 'reclining upright on bed in red dress',
      side_lying_with_book_and_flowers: 'side-lying with book and flowers',
      wake_up_on_bed: 'wake up, on the bed',
      arms_crossed: 'Arms crossed',
      hands_on_hips: 'Hands on hips',
      hands_in_pockets: 'Hands in pockets',
      one_hand_up_waving: 'One hand up / waving',
      hands_behind_back: 'Hands behind back',
      hands_touching_face_hair_neck_mouth: 'Hands touching face / hair / neck / mouth',
      swinging_hands: 'Swinging hands',
      selfie: 'Selfie',
      hands_holding_object: 'Hands holding object',
      hands_relaxed_by_sides: 'Hands relaxed by the sides',
      holding_an_accessory: 'Holding an accessory',
      hand_through_hair: 'Hand through the hair',
      hand_on_furniture_wall: 'Hand on furniture/wall',
      hand_under_chin_covering_mouth: 'Hand under chin / covering mouth',
      hand_wave_shielding_light: 'Hand wave / shielding light',
      hands_framing_body: 'Hands framing the body',
      hands_on_collar_adjusting_clothes: 'Hands on collar or adjusting clothes',
      hands_on_lap: 'Hands on lap',
      hand_on_shoulder: 'Hand on shoulder',
      hands_in_motion: 'Hands in motion',
      one_hand_up_one_down: 'One hand up, one down',
      hands_covering_eyes_peekaboo: 'Hands covering eyes / peek-a-boo',
      hands_elegantly_curved: 'Hands elegantly curved',
      handbag: 'Handbag',
      sunglasses: 'sunglasses',
      hat: 'hat',
      cap: 'cap',
      jewelry: 'jewelry',
      cups: 'cups',
      phones: 'phones',
      books: 'books',
      bags: 'bags',
      cake: 'cake',
      coffee_cup: 'coffee cup',
      trung_nguyen_coffee_cup: 'Trung Nguyen coffee cup',
      starbucks_coffee_cup: 'Starbucks coffee cup',
      flower: 'flower',
      bouquet: 'bouquet',
      chocolate: 'chocolate',
      fruit: 'fruit',
      leather_wallet: 'leather wallet',
      umbrella: 'Umbrella',
      plate: 'plate',
      spoon: 'spoon',
      teddy_bear: 'teddy bear',
      pillow: 'pillow',
      long_body_pillow: 'long body pillow',
      reading_book: 'reading book',
      one_book: 'onebook',
      magazine: 'magazine',
      fashion_magazine: 'fashion magazine',
      newspaper: 'newspaper',
      fresh: 'Fresh',
      casual: 'Casual',
      power_pose: 'Power pose',
      romantic: 'Romantic',
      playful: 'Playful',
      dynamic_action: 'Dynamic action',
      elegant: 'Elegant',
      neutral: 'Neutral',
      relaxed: 'Relaxed',
      blank_face: 'Blank face',
      serious: 'Serious',
      smiling: 'Smiling',
      big_smile_laughing: 'Big smile / Laughing',
      flirty_charming: 'Flirty / Charming',
      confident: 'Confident',
      joyful_excited: 'Joyful / Excited',
      fierce_intense: 'Fierce / Intense',
      proud: 'Proud',
      determined: 'Determined',
      dominant_powerful: 'Dominant / Powerful',
      surprised: 'Surprised',
      shocked: 'Shocked',
      curious: 'Curious',
      confused: 'Confused',
      loving: 'Loving',
      gentle: 'Gentle',
      dreamy: 'Dreamy',
      seductive: 'Seductive',
      affectionate: 'Affectionate',
      angry: 'Angry',
      disgusted: 'Disgusted',
      fearful: 'Fearful',
      anxious: 'Anxious',
      crying_tears: 'Crying / Tears',
      desperate: 'Desperate',
      sad: 'Sad',
      melancholy: 'Melancholy',
      lonely: 'Lonely',
      pensive: 'Pensive',
      tired_weary: 'Tired / Weary',
      lightly: 'lightly',
      softer: 'softer',
      dark: 'dark',
      pink_lips: 'pink lips',
      red_lips: 'red lips',
      blush: 'blush',
      white_pink_skin: 'white pink skin',
      rosy_face: 'rosy face',
      makeup_fair_skin: 'soft peach blush, pink/nude lips, avoid overly dark contour.Olive/medium skin',
      makeup_olive_skin: 'gold highlighter, coral or warm lip shades, bronze eyeshadows.Tan skin',
      makeup_tan_skin: 'warm copper eyes, berry or brick lipstick, golden shimmer.Dark skin',
      makeup_dark_skin: 'bold jewel tones (emerald, sapphire, ruby), deep red or plum lips, gold/bronze highlights.',
      my_home: 'my home',
      restaurant: 'Restaurant',
      resort: 'resort',
      coffee_house: 'coffee house',
      in_front_of_cafe: 'in front of the cafe',
      in_front_of_coffee_house: 'in front of coffee house',
      in_front_of_cafe_bar: 'in front of the cafe bar',
      in_front_of_reception_desk: 'in front of the reception desk',
      street_corner: 'street corner',
      walking_street: 'walking street',
      sidewalk: 'sidewalk',
      my_office: 'my office',
      secretary_office: "secretary's office",
      director_office: "director's office",
      presidential_office: 'presidential office',
      vtv_studio: 'VTV studio',
      current_events_studio: 'current events studio',
      mc_weather_forecast_evening: 'MC weather forecast evening',
      plain: 'Plain',
      white_background: 'white background',
      black_background: 'Black background',
      green_background: 'green background',
      green_photo_backdrop: 'Green photo backdrop',
      white_photo_backdrop: 'White photo backdrop',
      black_photo_backdrop: 'Black photo backdrop',
      city: 'city',
      nature: 'nature',
      indoors: 'indoors',
      library: 'Library',
      bookstore: 'Bookstore',
      supermarket: 'Supermarket',
      shopping_mall: 'Shopping mall',
      theater: 'theater',
      opera_house: 'Opera House',
      cinema: 'cinema',
      train_station: 'Train station',
      airport: 'Airport',
      hotel_lobby: 'Hotel lobby',
      rooftop: 'Rooftop',
      balcony: 'Balcony',
      market_bazaar: 'Market / Bazaar',
      classroom: 'Classroom',
      laboratory: 'Laboratory',
      beach: 'Beach',
      conference_hall: 'Conference hall',
      mountain: 'Mountain',
      workshop: 'Workshop',
      forest: 'Forest',
      desert: 'Desert',
      garden: 'Garden',
      lake: 'Lake',
      museum: 'Museum',
      art_gallery: 'Art gallery',
      concert_hall: 'Concert hall',
      temple: 'Temple',
      church: 'Church',
      castle: 'Castle',
      countryside: 'countryside',
      peaceful_countryside: 'peaceful countryside',
      ancient_village: 'ancient village',
      field: 'field',
      rice_fields: 'rice fields',
      ripe_rice_fields: 'ripe rice fields',
      under_the_field: 'under the field',
      steppe: 'steppe',
      green_grasslands: 'green grasslands',
      river: 'river',
      river_side: 'river side',
      living_room: 'living room',
      bathroom: 'bathroom',
      room_door: 'room door',
      bedroom: 'bedroom',
      bedroom_door: 'bedroom door',
      living_room_door: 'living room door',
      living_room_window: 'living room window',
      on_the_bed: 'on the bed',
      bathtub: 'bathtub',
      on_the_sofa: 'on the sofa',
      sofa: 'sofa',
      kitchen: 'kitchen',
      flower_garden: 'flower garden',
      rose_garden: 'rose garden',
      in_the_car: 'In the car',
      in_car_luxury: 'in car luxury',
      stand_next_to_car_luxury: 'stand next to the car luxury',
      standing_by_door_car_luxury: 'standing by the door the carluxury',
      driving_the_car: 'driving the car',
      on_moto: 'on moto',
      on_motorbike: 'on motorbike',
      on_motorbike_luxury: 'on motorbike luxury',
      pool: 'pool',
      infinity_pool: 'infinity pool',
      under_swimming_pool: 'under the swimming pool',
      gym: 'gym',
      gym_luxury: 'gym luxury',
      paris: 'paris',
      london: 'london',
      newyork: 'newyork',
      hoan_kiem_lake: 'hoan kiem lake',
      lakeside: 'lakeside',
      eiffel_tower: 'Eiffel Tower',
      liberties: 'liberties',
      luxury_street: 'luxury street',
      tree_lined_streets: 'tree-lined streets',
      phan_dinh_phung_street: 'Phan Dinh Phung Street',
      urban_area: 'urban area',
      new_urban_area: 'new urban area',
      new_luxury_urban_area: 'new luxury urban area',
      luxury_urban_area: 'luxury urban area',
      hanoi_old_quarter: 'Hanoi Old Quarter',
      hanoi_opera_house: 'Hanoi Opera House',
      hanoi_streets: 'Hanoi streets',
      saigon_streets: 'Saigon streets',
      independence_palace: 'Independence Palace',
      under_big_building: 'under the big building',
      trang_tien_plaza_lobby: 'Trang Tien Plaza lobby',
      trang_tien_plaza_street: 'Trang Tien Plaza street',
      ngo_quyen_street: 'Ngo Quyen Street',
      hanoi_post_office: 'Hanoi Post Office',
      hanoi_post_office_lobby: 'Hanoi Post Office lobby',
      park: 'park',
      park_bench: 'park bench',
      university_campus: 'university campus',
      hust_campus: 'Back Khoa University campus',
      vnu_campus: 'Quoc Gia University campus',
      vinuni_campus: 'Vin University campus',
      lecture_hall: 'lecture hall',
      university_lecture_hall: 'university lecture hall',
      podium: 'podium',
      hanoi_flagpole: 'Hanoi Flagpole',
      ben_thanh_market: 'Ben Thanh Market',
      subway_station: 'subway station',
      hanoi_cathedral: 'Hanoi Cathedral',
      ho_chi_minh_mausoleum: 'Ho Chi Minh Mausoleum',
      abstract: 'abstract',
      sunny: 'Sunny',
      raining: 'Raining',
      very_sunny: 'very sunny',
      overcast: 'Overcast',
      bright_sunshine: 'bright sunshine',
      light_rain: 'Light rain',
      heavy_rain: 'Heavy rain',
      fog: 'Fog',
      snowing: 'Snowing',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      dawn: 'Dawn',
      morning: 'Morning',
      yellow_sunshine: 'Yellow sunshine',
      strong_winds: 'Strong winds',
      light_breeze: 'light breeze',
      spring: 'spring',
      autumn: 'autumn',
      summer: 'summer',
      winter: 'winter',
      noon: 'noon',
      early_afternoon: 'early afternoon',
      afternoon: 'afternoon',
      dusk: 'dusk',
      night: 'night',
      evening: 'evening',
      near_dawn: 'near dawn',
      natural: 'Natural',
      soft: 'Soft',
      hard: 'Hard',
      neon: 'Neon',
      golden_hour: 'Golden Hour',
      golden_hour_cinematic: 'golden hour cinematic light',
      blue_hour: 'Blue Hour',
      sunrise_sunset: 'Sunrise / Sunset',
      midday_light: 'Midday Light',
      shade_light: 'Shade Light',
      key_light: 'Key Light',
      fill_light: 'Fill Light',
      back_light: 'Back Light',
      rim_light: 'Rim Light',
      hair_light: 'Hair Light',
      side_light: 'Side Light',
      top_light: 'Top Light',
      low_light: 'Low Light',
      bottom_light: 'Bottom Light',
      rembrandt_lighting: 'Rembrandt Lighting',
      split_lighting: 'Split Lighting',
      butterfly_paramount_lighting: 'Butterfly / Paramount Lighting',
      loop_lighting: 'Loop Lighting',
      silhouette: 'Silhouette',
      low_key_lighting: 'Low Key Lighting',
      high_key_lighting: 'High Key Lighting',
      dramatic_lighting: 'dramatic lighting',
      glowing_blue_neon: 'glowing blue neon',
      reflective_surfaces: 'reflective surfaces',
      volumetric_lighting: 'Volumetric Lighting',
      crepuscular_rays_god_rays: 'Crepuscular Rays/God Rays',
      haze_mist_fog: 'Haze / Mist / Fog',
      caustics: 'Caustics',
      subsurface_scattering_sss: 'Subsurface Scattering (SSS)',
      iridescence_pearlescent: 'Iridescence / Pearlescent',
      candlelight: 'Candlelight',
      firelight: 'Firelight',
      bioluminescent: 'Bioluminescent',
      tungsten_light: 'Tungsten Light',
      fluorescent_light: 'Fluorescent Light',
      film_noir_lighting: 'Film Noir Lighting',
      chiaroscuro: 'Chiaroscuro',
      balanced_lighting: 'Balanced Lighting',
      balanced_exposure: 'Balanced Exposure',
      overexposure: 'Overexposure',
      underexposure: 'Underexposure',
      dynamic_range_balance: 'Dynamic Range Balance',
      white_balance: 'White Balance',
      necklace: 'necklace',
      pearl_necklace: 'pearl necklace',
      gold_necklace: 'gold necklace',
      diamond_necklace: 'diamond necklace',
      accessories_luxury: 'Accessories Luxury',
      womens_watches: "women's watches",
      bracelet: 'bracelet',
      beaded_bracelets: 'beaded bracelets',
      shake_hands: 'shake hands',
      diamond_bracelet: 'diamond bracelet',
      gold_bracelet: 'gold bracelet',
      silver_bracelet: 'silver bracelet',
      shoes: 'shoes',
      sneakers: 'sneakers',
      high_heels: 'high heels',
      sandal: 'sandal',
      slippers: 'slippers',
      high_top_shoes: 'high-top shoes',
      womens_boots: "women's boots",
      high_boots: 'high boots',
      mens_shoes: "men's shoes",
      western_shoes: 'western shoes',
      luxury_accessories: 'luxury accessories',
      claw_clips: 'Claw Clips',
      jaw_clips: 'Jaw Clips',
      alice_bands: 'Alice bands',
      headbands: 'Headbands',
      scrunchies: 'Scrunchies',
      bobby_pins: 'Bobby Pins',
      hair_pins: 'Hair Pins',
      ribbons: 'Ribbons',
      hair_scarves: 'Hair Scarves',
      hair_combs: 'Hair Combs',
      decorative_combs: 'Decorative Combs',
      tiaras: 'Tiaras',
      crowns: 'Crowns',
      hairpieces: 'Hairpieces',
      hair_extensions: 'Hair Extensions',
      hair_clips_on_extensions: 'Hair Clips-on Extensions',
      buyao: 'Buyao',
      tassel_hairpins: 'Tassel Hairpins',
      earrings: 'Earrings',
      ear_cuffs: 'Ear Cuffs',
      ear_chains: 'Ear Chains',
      ear_cuff_chains: 'Ear Cuff Chains',
      ear_jackets: 'Ear Jackets',
      ear_climbers: 'Ear Climbers',
      ear_crawlers: 'Ear Crawlers',
      huggies: 'Huggies',
      hoop_earrings: 'Hoop Earrings',
      gold: 'Gold',
      silver: 'Silver',
      diamond: 'Diamond',
      quartz: 'Quartz',
      amethyst: 'Amethyst',
      crystal: 'Crystal',
      plastic: 'Plastic',
      make_long: 'Make long',
      make_short: 'Make short',
      vase: 'vase',
      christmas_decorations: 'Christmas decorations',
      body_pillow: 'body pillow',
      luxury_interior: 'luxury interior',
      lunar_new_year_decoration: 'Lunar New Year decoration',
      wooden_table: 'wooden table',
      wooden_chair: 'wooden chair',
      piano: 'piano',
      wall_paintings: 'wall paintings',
      bonsai_pots: 'bonsai pots',
      antique_clocks: 'antique clocks',
      antique_grandfather_clock: 'antique grandfather clock',
      luxury_wooden_chair: 'luxury wooden chair',
      indoor_plants: 'indoor plants',
      table_work: 'table work',
      dressing_table: 'dressing table',
      luxury_sofa: 'luxury sofa',
      wood_painting: 'wood painting',
      wooden_art_painting: 'wooden art painting',
      famous_people_paintings: 'famous people paintings',
      plant_pots: 'plant pots',
      fish_tank: 'fish tank',
      aquarium: 'aquarium',
      tea_table: 'tea table',
      natural_shades: 'Natural Shades',
      black: 'Black',
      dark_brown_espresso: 'Dark Brown / Espresso',
      medium_brown_chestnut: 'Medium Brown / Chestnut',
      light_brown_caramel: 'Light Brown / Caramel',
      blonde: 'Blonde',
      platinum_blonde: 'Platinum Blonde',
      golden_blonde: 'Golden Blonde',
      ash_blonde: 'Ash Blonde',
      honey_blonde: 'Honey Blonde',
      ash_brown: 'Ash Brown',
      smoky_gray_silver_ash: 'Smoky Gray / Silver Ash',
      ash_green: 'Ash Green',
      smoky_lavender_violet_ash: 'Smoky Lavender / Violet Ash',
      copper_red: 'Copper Red',
      burgundy_wine_red: 'Burgundy / Wine Red',
      reddish_brown: 'Reddish Brown',
      auburn: 'Auburn',
      pastel_pink_rose_gold: 'Pastel Pink / Rose Gold',
      mint_baby_blue: 'Mint / Baby Blue',
      peach_blonde: 'Peach Blonde',
      blue_navy_electric_blue: 'Blue / Navy / Electric Blue',
      emerald_green_neon_green: 'Emerald Green / Neon Green',
      deep_purple_violet: 'Deep Purple / Violet',
      fuchsia_magenta: 'Fuchsia / Magenta',
      ombre: 'Ombre',
      balayage: 'Balayage',
      highlight_lowlight: 'Highlight / Lowlight',
      two_tone_peekaboo: 'Two-tone / Peekaboo',
      ashy_gradient: 'Ashy Gradient',
      platinum: 'platinum',
      shoulder_length: 'shoulder-length',
      short_hair: 'short hair',
      high_bun: 'High bun',
      long_hair: 'long hair',
      side_braids: 'Side braids',
      tomboy: 'tomboy',
      wavy_lob: 'Wavy Lob',
      straight_lob: 'Straight Lob',
      layered_shoulder_length: 'Layered Shoulder-length',
      blunt_cut: 'Blunt Cut',
      shoulder_length_with_bangs: 'Shoulder-length with Bangs',
      pixie_cut: 'Pixie Cut',
      bob_cut: 'Bob Cut',
      asymmetrical_bob: 'Asymmetrical Bob',
      curly_bob: 'Curly Bob',
      french_bob: 'French Bob',
      classic_high_bun: 'Classic High Bun',
      loose_side_braid: 'Loose Side Braid',
      messy_bun: 'Messy Bun',
      top_knot: 'Top Knot',
      half_up_half_down: 'Half-up Half-down',
      braided_bun: 'Braided Bun',
      sleek_high_bun: 'Sleek High Bun',
      wavy_long_hair: 'Wavy Long Hair',
      curly_long_hair: 'Curly Long Hair',
      layered_long_hair: 'Layered Long Hair',
      straight_long_hair: 'Straight Long Hair',
      fishtail_side_braid: 'Fishtail Side Braid',
      dutch_side_braid: 'Dutch Side Braid',
      messy_side_braid: 'Messy Side Braid',
      side_braid_crown: 'Side Braid Crown',
      short_crop: 'Short Crop',
      undercut_pixie: 'Undercut Pixie',
      shaggy_short_cut: 'Shaggy Short Cut',
      two_block_haircut: 'Two-block Haircut',
      buzz_cut: 'Buzz Cut',
      space_buns: 'Space Buns',
      afro_curly_natural: 'Afro / Curly Natural',
      ponytail: 'Ponytail',
      wolf_cut: 'Wolf Cut',
      shag_cut: 'Shag Cut',
      curtain_bangs: 'Curtain Bangs',
      looking_straight: 'Looking straight',
      looking_at_camera: 'Looking at camera',
      looking_away: 'Looking away',
      looking_up: 'Looking up',
      looking_down: 'Looking down',
      looking_sideways: 'Looking sideways',
      over_the_shoulder_look: 'Over the shoulder look',
      close_up_face_pose: 'Close-up face pose',
      profile_pose: 'Profile pose',
      eye_level: 'Eye-level',
      low_angle: 'Low-angle',
      high_angle: 'High-angle',
      full_shot: 'Full shot',
      overhead: 'Overhead',
      dutch_angle: 'Dutch angle',
      action: 'Action',
      static_still: 'Static / Still',
      group: 'Group',
      couple: 'Couple',
      telephoto: 'Telephoto',
      panorama: 'Panorama',
      medium_distance: 'Medium distance',
      ar_9_16: '9:16',
      ar_16_9: '16:9',
      ar_1_1: '1:1',
      ar_3_4: '3:4',
      bokeh: 'Bokeh',
      lens_flare: 'Lens flare',
      film_grain: 'Film grain',
      vintage: 'Vintage',
      rim_light_edge_light: 'Rim light / Edge light',
      spotlight: 'Spotlight',
      backlight_hair_light: 'Backlight / Hair light',
      accent_light: 'Accent light',
      practical_light: 'Practical light',
      motivated_light: 'Motivated light',
      iq_phase_one_xf_iq4_150mp: 'Phase One XF IQ4 150MP',
      iq_schneider_80mm_f2_8: 'Schneider Kreuznach 80mm f/2.8',
      iq_iso_80: 'ISO 80',
      iq_iso_100: 'ISO 100',
      iq_1_1000s: '1/1000s',
      iq_16_bit_raw: '16-bit RAW',
      iq_151mp: '151MP',
      iq_35mm_ls_f3_5: '35 mm LS f/3.5',
      iq_110mm_ls_f2_8: '110 mm LS f/2.8',
      iq_120mm_ls_f4: '120 mm LS f/4',
      iq_240mm_ls_f4_5: '240 mm LS f/4.5',
      iq_schneider_150mm_ls_f2_8: 'Schneider Kreuznach 150 mm LS f/2.8',
      iq_sony_a7r_iv: 'Sony a7R IV',
      iq_85mm_f1_4: '85mm f/1.4 lens',
      iq_sony_alpha_ilce_1m2: 'Sony-alpha-ilce-1m2',
      iq_sony_fe_600mm_f4: 'Sony FE 600mm f/4 GM OSS',
      iq_sony_fe_200_600mm: 'Sony FE 200-600mm f/5.6-6.3 G OSS',
      iq_sony_fe_70_200mm: 'Sony FE 70-200mm f/2.8 GM OSS',
      iq_8k_editorial: '8K editorial quality',
      iq_high_res_surreal: 'high-resolution surreal image',
      iq_hyper_realistic: 'hyper-realistic',
      iq_ultra_detailed: 'ultra-detailed',
      iq_close_up_portrait: 'close-up portrait',
      iq_razor_sharp: 'razor-sharp details',
      iq_breathtaking: 'breathtaking',
      iq_ultrawide_landscape: 'ultra-wide landscape photograph',
      iq_hdr: 'HDR (High Dynamic Range )',
      iq_cinematic: 'cinematic',
      iq_epic_scale: 'epic scale',
      iq_high_detail: 'high detail',
      iq_masterpiece: 'masterpiece',
      iq_pro_studio_shot: 'Professional studio product shot',
      iq_minimalist_selective_focus: 'Minimalist style, selective focus',
      iq_shallow_dof: 'shallow depth of field',
      iq_commercial_photography: 'commercial photography',
      iq_cyberpunk_aesthetic: 'Cyberpunk aesthetic',
      iq_moody_atmosphere: 'moody atmosphere',
      iq_cinematic_wide_shot: 'cinematic wide shot',
      iq_intricate_details: 'intricate details',
      iq_unreal_engine_5: 'rendered in Unreal Engine 5',
      iq_octane_render: 'octane render',
  },
  vi: {
      // General UI
      headerTitle: 'Xưởng Thời Trang',
      processing: 'Đang xử lý...',
      errorPrefix: 'Lỗi: ',
      toggleTheme: 'Đổi Giao Diện',
      selectLanguage: 'Chọn Ngôn Ngữ',

      // Main Sections
      originalModel: '1. Người Mẫu Gốc',
      separateOutfit: 'Tách Trang Phục',
      separating: 'Đang tách trang phục...',
      useAsNewModel: 'Dùng Làm Mẫu Mới',
      
      separatedOutfit: '2. Trang Phục Đã Tách',
      separatingOutfit: 'Đang tách trang phục...',
      outfitPlaceholder: 'Trang phục sẽ hiện ở đây sau khi tách.',
      uploadOutfit: 'Hoặc Tải Trang Phục Lên',

      newModel: 'Người Mẫu Mới',
      generateImages: '✨ Tạo Hình Ảnh',
      generatingMessage: 'Đang tạo các ý tưởng thời trang... Quá trình này có thể mất một vài phút.',

      generatedConcepts: '4. Ý Tưởng Đã Tạo',
      conceptsPlaceholder: 'Hình ảnh bạn tạo sẽ xuất hiện ở đây.',
      
      fashionFlatSketch: '5. Phác Thảo Kỹ Thuật',
      sourceConcept: 'Từ Ý Tưởng Gốc',
      
      patternLayoutTitle: '6. Rập Mẫu & Giác Sơ Đồ',
      patternModelAccordion: '6.1 Tạo Rập Mẫu',
      markerLayoutAccordion: '6.2 Giác Sơ Đồ Vải',
      consumptionAccordion: '6.3 Tính Toán Định Mức Vải',

      // Image Actions
      uploadImage: 'Tải Ảnh Lên',
      changeImage: 'Đổi Ảnh',
      clearImage: 'Xóa Ảnh',
      downloadOutfit: 'Tải Trang Phục',
      changeOutfit: 'Đổi Trang Phục',
      clearOutfit: 'Xóa Trang Phục',
      deleteConcept: 'Xóa Ý Tưởng',
      previewImage: 'Xem Trước Ảnh',
      downloadImage: 'Tải Ảnh Xuống',
      previousImage: 'Ảnh Trước',
      nextImage: 'Ảnh Sau',

      // Sketching & Patterning Actions
      flatSketch: 'Phác Thảo Kỹ Thuật',
      sketching: 'Đang phác thảo...',
      pattern: 'Tạo Rập',
      patterning: 'Đang tạo rập...',
      
      // Sketch & Pattern Types
      technicalDrawing: 'Bản Vẽ Kỹ Thuật',
      fashionIllustration: 'Minh Họa Thời Trang',
      basePatterns: 'Các Loại Rập Cơ Bản',
      gradingPatterns: 'Rập Nhảy Size (Theo Cỡ)',
      fabricUsage: 'Định Mức Vải Ước Tính Theo Size',
      
      // Marker Layout
      markerLayoutDesc: "Phần này tạo ra một sơ đồ 2D tối ưu ('giác sơ đồ') của tất cả các chi tiết rập trên khổ vải đã chỉ định. Mục tiêu là giảm thiểu lượng vải thừa bằng cách sắp xếp các chi tiết sát nhau nhất có thể.",
      fabricInputs: 'Thông Số Vải',
      fabricWidth: 'Khổ Vải (m)',
      fabricLength: 'Chiều Dài Vải (m)',
      generateLayout: 'Tạo Sơ Đồ',
      generating: 'Đang tạo...',
      optimizedLayout: 'Sơ Đồ Đã Tối Ưu',
      
      // Consumption Calculation
      fabricProductionGoals: 'Mục Tiêu Vải & Sản Xuất',
      qtyS: 'SL Cỡ S',
      qtyM: 'SL Cỡ M',
      qtyL: 'SL Cỡ L',
      qtyXL: 'SL Cỡ XL',
      qtyXXL: 'SL Cỡ XXL',
      referenceModel: 'Người Mẫu Tham Khảo (Mặc Cỡ M)',
      height: 'Chiều Cao',
      weight: 'Cân Nặng',
      bust: 'Vòng Ngực',
      waist: 'Vòng Eo',
      hips: 'Vòng Mông',
      sleeveLen: 'Dài Tay',
      garmentLen: 'Dài Áo/Váy',
      estFabricS: 'ĐM Vải/S',
      lossRateFactors: 'Các Yếu Tố Hao Hụt',
      lossShrinkage: 'Co Rút/Giặt Ủi',
      lossDefects: 'Lỗi Vải',
      lossSpreading: 'Trải Vải',
      calculateConsumption: 'Tính Định Mức',
      calculating: 'Đang tính toán...',
      calculationOutput: 'Kết Quả Tính Toán',
      achievedProduction: 'Sản Lượng Đạt Được',
      byGarmentDesc: '(Sản phẩm đi theo bộ hoặc thành phần riêng biệt như đã chọn lúc Tạo Rập)',
      fabricSummary: 'Tổng Kết Vải',
      surplusProduction: 'Ước Tính Sản Xuất Thêm',
      surplusDesc: 'Ước tính số lượng sản phẩm có thể sản xuất thêm từ vải thừa, tối ưu theo từng cỡ để giảm lãng phí.',
      
      // Pattern Modal
      patternModalTitle: 'Số Đo Người Mẫu (Cỡ M)',
      garmentType: 'Loại Trang Phục (Chọn một hoặc nhiều)',
      provideInfo: 'Cung Cấp Thêm Thông Tin Về Sản Phẩm',
      provideInfoPlaceholder: "Ví dụ: 'Vải thun co giãn tốt', 'Thêm dây kéo bên hông', v.v.",
      cancel: 'Hủy',
      close: 'Đóng',
      patternNow: 'Tạo Rập Ngay',

      // Advanced Controls
      advancedCustomizations: 'Tùy Chỉnh Nâng Cao',
      materialAndStyle: 'Chất Liệu & Kiểu Dáng',
      replaceOutfitMaterial: 'Thay Chất Liệu Trang Phục',
      recolorOutfit: 'Đổi Màu Trang Phục',
      uploadMaterial: 'Tải Lên Chất Liệu',
      clearMaterial: 'Xóa Chất Liệu',
      selectColor: 'Chọn Màu',
      imageComposition: 'Hình Ảnh & Bố Cục',
      imageQualityDetails: 'Chất Lượng & Chi Tiết Ảnh',
      modelPoseEmotion: 'Tư Thế & Cảm Xúc',
      sceneEnvironment: 'Bối Cảnh & Môi Trường',
      appearanceStyling: 'Ngoại Hình & Phong Cách',
      accessoriesGarments: 'Phụ Kiện & Trang Phục Phụ',
      prompt: 'Prompt (Yêu Cầu Tùy Chỉnh)',
      promptPlaceholder: 'Ví dụ: Cho người mẫu đội mũ bảo hiểm của tương lai.',
      uploadBackground: 'Tải Lên Ảnh Nền',
      clearBackground: 'Xóa Ảnh Nền',
      
      // Control Option Labels
      imageType: 'Loại Ảnh',
      pose: 'Tư Thế',
      handPose: 'Tư Thế Tay',
      handsHoldingObject: 'Vật Cầm Tay',
      emotion: 'Cảm Xúc',
      makeUpModel: 'Phong Cách Trang Điểm',
      background: 'Bối Cảnh',
      weather: 'Thời Tiết',
      timing: 'Thời Gian Trong Ngày',
      lighting: 'Ánh Sáng',
      lightingBalance: 'Cân Bằng Sáng',
      neckAccessories: 'Phụ Kiện Cổ',
      handAccessories: 'Phụ Kiện Tay',
      footAccessories: 'Phụ Kiện Chân (Giày/Dép)',
      hairAccessories: 'Phụ Kiện Tóc',
      earAccessories: 'Phụ Kiện Tai',
      sleeveLength: 'Độ Dài Tay Áo',
      garmentLength: 'Độ Dài Trang Phục',
      decorAccessories: 'Phụ Kiện Trang Trí',
      hairColor: 'Màu Tóc',
      hairStyle: 'Kiểu Tóc',
      gazeDirection: 'Hướng Nhìn',
      cameraAngle: 'Góc Máy',
      aspectRatio: 'Tỷ Lệ Khung Hình',
      specialEffects: 'Hiệu Ứng Đặc Biệt',
      imageQuality: 'Chất Lượng Hình Ảnh',
      
      // Option Keys
      none: 'Không Có',
      random: 'Ngẫu Nhiên',
      default: 'Mặc Định',
      portrait: 'Chân Dung',
      full_body: 'Toàn Thân',
      street_style: 'Phong Cách Đường Phố',
      lookbook: 'Lookbook',
      studio: 'Studio',
      close_up: 'Cận Cảnh',
      medium_shot_half_body: 'Trung Cảnh / Nửa Thân',
      three_quarter_shot: 'Cảnh 3/4 (3/4 Thân)',
      detail_shot: 'Ảnh Chi Tiết',
      flat_lay: 'Flat Lay',
      editorial_shot: 'Ảnh Biên Tập',
      catalog_ecommerce_shot: 'Ảnh Danh Mục / TMĐT',
      runway_shot: 'Ảnh Sàn Diễn',
      candid_shot: 'Ảnh Tự Nhiên',
      high_fashion_shot: 'Ảnh Thời Trang Cao Cấp',
      lifestyle_shot: 'Ảnh Đời Thường',
      cinematic_shot: 'Ảnh Điện Ảnh',
      monochrome_bw_shot: 'Ảnh Đơn Sắc / Đen Trắng',
      avant_garde_shot: 'Ảnh Tiên Phong',
      standing_straight: 'Đứng Thẳng',
      standing: 'Đứng',
      walking: 'Đi Bộ',
      running: 'Chạy',
      sitting: 'Ngồi',
      sitting_straight: 'Ngồi Thẳng',
      one_leg_over_bench: 'Một Chân Gác Lên Ghế',
      side_sitting: 'Ngồi Nghiêng',
      ground_sitting: 'Ngồi Bệt',
      reclining_pose: 'Tư Thể Ngả Người',
      bent_knees: 'Gập Gối',
      one_leg_extended_one_bent: 'Một Chân Duỗi, Một Chân Co',
      leg_pop: 'Nhón Chân',
      high_knee: 'Nâng Cao Gối',
      overlapping_legs: 'Chân Vắt Chéo',
      wide_stance: 'Đứng Dạng Chân',
      legs_together_tiptoe: 'Chụm Chân Kiễng Gót',
      leaning: 'Dựa Người',
      crossed_legs: 'Vắt Chéo Chân',
      weight_on_one_leg: 'Trụ Một Chân',
      crossed_legs_standing: 'Đứng Vắt Chéo Chân',
      lying_down: 'Nằm',
      crouching_squatting: 'Tư Thể Ngồi Xổm',
      hands_over_head: 'Tay Qua Đầu',
      one_hand_over_head: 'Một Tay Qua Đầu',
      stand_in_front_of_mirror: 'Đứng Trước Gương',
      stretching_pose: 'Tư Thể Vươn Vai',
      mid_step: 'Giữa Bước Đi',
      dynamic: 'Năng Động',
      dynamic_stride: 'Sải Bước Năng Động',
      jumping: 'Nhảy',
      turning: 'Xoay Người',
      spin: 'Xoay Vòng',
      casual_feminine_leg_cross: 'Vắt Chân Nữ Tính',
      one_leg_slightly_forward: 'Một Chân Hơi Bước Tới',
      one_leg_bent: 'Một Chân Co',
      lean_against_the_wall: 'Dựa Vào Tường',
      based_on: 'Dựa Trên',
      based: 'Dựa',
      lying_on_back: 'Nằm Ngửa',
      hands_relaxed: 'Tay Thả Lỏng',
      hands_clasped_in_front: 'Tay Đan Nhẹ Phía Trước',
      relaxed_pose: 'Tư Thể Thư Giãn',
      crossed_legs_relaxed_arms: 'Chân Vắt Chéo, Tay Thả Lỏng',
      hands_framing_face: 'Tay Tạo Khung Cho Mặt',
      three_quarter_angle: 'Góc 3/4',
      one_hand_on_waist: 'Một Tay Chống Hông',
      confident_stance: 'Dáng Tự Tin',
      holding_lapel: 'Giữ Nhẹ Ve Áo',
      one_knee_bent: 'Một Gối Co',
      hair_spread_out: 'Tóc Xõa Tung',
      propped_on_elbows: 'Chống Khuỷu Tay',
      looking_back_over_shoulder: 'Nhìn Qua Vai',
      legs_bent_upward: 'Chân Co Lên',
      classic_side_pose: 'Tư Thể Nghiêng Cổ Điển',
      hand_on_face_neck: 'Tay Đặt Lên Mặt/Cổ',
      curled_pose: 'Tư Thể Cuộn Người',
      supported_by_arm: 'Chống Tay',
      on_sofa_chaise: 'Trên Sofa / Ghế Dài',
      crossed_legs_recline: 'Nằm Vắt Chéo Chân',
      diagonal_body_line: 'Đường Chéo Cơ Thể',
      upside_down_pose: 'Tư Thể Lộn Ngược',
      floor_fashion_pose: 'Tạo Dáng Trên Sàn',
      group_lying_pose: 'Tư Thể Nằm Nhóm',
      starfish: 'Sao Biển',
      soldier: 'Người Lính',
      prone_position: 'Nằm Sấp',
      side_sleeping: 'Nằm Nghiêng',
      fetal_position: 'Tư Thể Bào Thai',
      log_position: 'Tư Thể Khúc Gỗ',
      yearner_position: 'Tư Thể Khao Khát',
      reclined_semi_fowler: 'Nửa Nằm Nửa Ngồi',
      spooning: 'Tư Thể Úp Thìa',
      tangled_position: 'Tư Thể Quấn Lấy Nhau',
      couple_face_to_face: 'Cặp Đôi Mặt Đối Mặt',
      lying_on_stomach_legs_bent: 'Nằm Sấp, Chân Co Lên',
      lying_on_side_facing_window: 'Nằm Nghiêng Nhìn Ra Cửa Sổ',
      lying_on_stomach_chin_on_hand: 'Nằm Sấp, Tay Chống Cằm',
      kneeling_on_bed_tying_hair: 'Quỳ Trên Giường Buộc Tóc',
      lying_on_back_hand_covering_eyes: 'Nằm Ngửa, Tay Che Mắt',
      wrapped_in_sheets_sitting_with_breakfast: 'Quấn Chăn Ngồi Ăn Sáng Trên Giường',
      lying_on_side_with_flowers: 'Nằm Nghiêng Bên Hoa',
      lying_on_stomach_with_camera: 'Nằm Sấp Cầm Máy Ảnh',
      reclining_upright_on_bed_in_red_dress: 'Tựa Người Trên Giường Trong Váy Đỏ',
      side_lying_with_book_and_flowers: 'Nằm Nghiêng Với Sách Và Hoa',
      wake_up_on_bed: 'Thức Dậy Trên Giường',
      arms_crossed: 'Khoanh Tay',
      hands_on_hips: 'Chống Hông',
      hands_in_pockets: 'Đút Tay Túi Quần',
      one_hand_up_waving: 'Một Tay Giơ Lên / Vẫy',
      hands_behind_back: 'Tay Sau Lưng',
      hands_touching_face_hair_neck_mouth: 'Tay Chạm Mặt / Tóc / Cổ / Miệng',
      swinging_hands: 'Vung Tay',
      selfie: 'Tự Sướng',
      hands_holding_object: 'Tay Cầm Đồ Vật',
      hands_relaxed_by_sides: 'Tay Thả Lỏng Hai Bên',
      holding_an_accessory: 'Cầm Phụ Kiện',
      hand_through_hair: 'Luồn Tay Vào Tóc',
      hand_on_furniture_wall: 'Tay Vịn Đồ Đạc/Tường',
      hand_under_chin_covering_mouth: 'Tay Chống Cằm / Che Miệng',
      hand_wave_shielding_light: 'Vẫy Tay / Che Nắng',
      hands_framing_body: 'Tay Tạo Khung Cơ Thể',
      hands_on_collar_adjusting_clothes: 'Tay Trên Cổ Áo / Chỉnh Trang Phục',
      hands_on_lap: 'Tay Trên Đùi',
      hand_on_shoulder: 'Tay Trên Vai',
      hands_in_motion: 'Tay Chuyển Động',
      one_hand_up_one_down: 'Một Tay Lên, Một Tay Xuống',
      hands_covering_eyes_peekaboo: 'Tay Che Mắt / Ú Òa',
      hands_elegantly_curved: 'Tay Cong Thanh Lịch',
      handbag: 'Túi Xách',
      sunglasses: 'Kính Râm',
      hat: 'Mũ',
      cap: 'Mũ Lưỡi Trai',
      jewelry: 'Trang Sức',
      cups: 'Cốc',
      phones: 'Điện Thoại',
      books: 'Sách',
      bags: 'Túi',
      cake: 'Bánh Ngọt',
      coffee_cup: 'Cốc Cà Phê',
      trung_nguyen_coffee_cup: 'Cốc Cà Phê Trung Nguyên',
      starbucks_coffee_cup: 'Cốc Cà Phê Starbucks',
      flower: 'Hoa',
      bouquet: 'Bó Hoa',
      chocolate: 'Sô Cô La',
      fruit: 'Trái Cây',
      leather_wallet: 'Ví Da',
      umbrella: 'Ô',
      plate: 'Đĩa',
      spoon: 'Thìa',
      teddy_bear: 'Gấu Bông',
      pillow: 'Gối',
      long_body_pillow: 'Gối Ôm',
      reading_book: 'Đọc Sách',
      one_book: 'Một Quyển Sách',
      magazine: 'Tạp Chí',
      fashion_magazine: 'Tạp Chí Thời Trang',
      newspaper: 'Báo',
      fresh: 'Tươi Mới',
      casual: 'Thoải Mái',
      power_pose: 'Tư Thể Quyền Lực',
      romantic: 'Lãng Mạn',
      playful: 'Tinh Nghịch',
      dynamic_action: 'Hành Động',
      elegant: 'Thanh Lịch',
      neutral: 'Trung Tính',
      relaxed: 'Thư Giãn',
      blank_face: 'Mặt Vô Cảm',
      serious: 'Nghiêm Túc',
      smiling: 'Mỉm Cười',
      big_smile_laughing: 'Cười Tươi / Cười Lớn',
      flirty_charming: 'Tán Tỉnh / Duyên Dáng',
      confident: 'Tự Tin',
      joyful_excited: 'Vui Vẻ / Hào Hứng',
      fierce_intense: 'Mãnh Liệt / Dữ Dội',
      proud: 'Tự Hào',
      determined: 'Quyết Tâm',
      dominant_powerful: 'Áp Đảo / Quyền Lực',
      surprised: 'Ngạc Nhiên',
      shocked: 'Sốc',
      curious: 'Tò Mò',
      confused: 'Bối Rối',
      loving: 'Yêu Thương',
      gentle: 'Dịu Dàng',
      dreamy: 'Mơ Màng',
      seductive: 'Quyến Rũ',
      affectionate: 'Âu Yếm',
      angry: 'Tức Giận',
      disgusted: 'Chán Ghét',
      fearful: 'Sợ Hãi',
      anxious: 'Lo Lắng',
      crying_tears: 'Khóc / Rơi Lệ',
      desperate: 'Tuyệt Vọng',
      sad: 'Buồn',
      melancholy: 'U Sầu',
      lonely: 'Cô Đơn',
      pensive: 'Trầm Tư',
      tired_weary: 'Mệt Mỏi',
      lightly: 'Trang Điểm Nhẹ',
      softer: 'Trang Điểm Mềm Mại',
      dark: 'Trang Điểm Đậm',
      pink_lips: 'Môi Hồng',
      red_lips: 'Môi Đỏ',
      blush: 'Má Hồng',
      white_pink_skin: 'Da Trắng Hồng',
      rosy_face: 'Mặt Hồng Hào',
      makeup_fair_skin: 'Da Trắng: Má Hồng Đào, Môi Hồng/Nude',
      makeup_olive_skin: 'Da Olive: Highlight Vàng, Môi San Hô',
      makeup_tan_skin: 'Da Ngăm: Mắt Đồng, Môi Đỏ Gạch',
      makeup_dark_skin: 'Da Sẫm Màu: Tông Đá Quý, Môi Mận',
      my_home: 'Nhà Tôi',
      restaurant: 'Nhà Hàng',
      resort: 'Khu Nghỉ Dưỡng',
      coffee_house: 'Quán Cà Phê',
      in_front_of_cafe: 'Trước Quán Cà Phê',
      in_front_of_coffee_house: 'Trước Tiệm Cà Phê',
      in_front_of_cafe_bar: 'Trước Quầy Bar Cà Phê',
      in_front_of_reception_desk: 'Trước Quầy Lễ Tân',
      street_corner: 'Góc Phố',
      walking_street: 'Phố Đi Bộ',
      sidewalk: 'Vỉa Hè',
      my_office: 'Văn Phòng Của Tôi',
      secretary_office: 'Văn Phòng Thư Ký',
      director_office: 'Văn Phòng Giám Đốc',
      presidential_office: 'Văn Phòng Tổng Thống',
      vtv_studio: 'Trường Quay VTV',
      current_events_studio: 'Trường Quay Thời Sự',
      mc_weather_forecast_evening: 'MC Dự Báo Thời Tiết Tối',
      plain: 'Nền Trơn',
      white_background: 'Nền Trắng',
      black_background: 'Nền Đen',
      green_background: 'Nền Xanh Lá',
      green_photo_backdrop: 'Phông Ảnh Xanh Lá',
      white_photo_backdrop: 'Phông Ảnh Trắng',
      black_photo_backdrop: 'Phông Ảnh Đen',
      city: 'Thành Phố',
      nature: 'Thiên Nhiên',
      indoors: 'Trong Nhà',
      library: 'Thư Viện',
      bookstore: 'Hiệu Sách',
      supermarket: 'Siêu Thị',
      shopping_mall: 'Trung Tâm Thương Mại',
      theater: 'Nhà Hát',
      opera_house: 'Nhà Hát Lớn',
      cinema: 'Rạp Chiếu Phim',
      train_station: 'Ga Tàu',
      airport: 'Sân Bay',
      hotel_lobby: 'Sảnh Khách Sạn',
      rooftop: 'Sân Thượng',
      balcony: 'Ban Công',
      market_bazaar: 'Chợ',
      classroom: 'Lớp Học',
      laboratory: 'Phòng Thí Nghiệm',
      beach: 'Bãi Biển',
      conference_hall: 'Hội Trường',
      mountain: 'Núi',
      workshop: 'Xưởng Làm Việc',
      forest: 'Rừng',
      desert: 'Sa Mạc',
      garden: 'Vườn',
      lake: 'Hồ',
      museum: 'Bảo Tàng',
      art_gallery: 'Triển Lãm Nghệ Thuật',
      concert_hall: 'Phòng Hòa Nhạc',
      temple: 'Đền',
      church: 'Nhà Thờ',
      castle: 'Lâu Đài',
      countryside: 'Nông Thôn',
      peaceful_countryside: 'Làng Quê Yên Bình',
      ancient_village: 'Làng Cổ',
      field: 'Cánh Đồng',
      rice_fields: 'Đồng Lúa',
      ripe_rice_fields: 'Đồng Lúa Chín',
      under_the_field: 'Dưới Ruộng',
      steppe: 'Thảo Nguyên',
      green_grasslands: 'Đồng Cỏ Xanh',
      river: 'Sông',
      river_side: 'Bờ Sông',
      living_room: 'Phòng Khách',
      bathroom: 'Phòng Tắm',
      room_door: 'Cửa Phòng',
      bedroom: 'Phòng Ngủ',
      bedroom_door: 'Cửa Phòng Ngủ',
      living_room_door: 'Cửa Phòng Khách',
      living_room_window: 'Cửa Sổ Phòng Khách',
      on_the_bed: 'Trên Giường',
      bathtub: 'Bồn Tắm',
      on_the_sofa: 'Trên Ghế Sofa',
      sofa: 'Ghế Sofa',
      kitchen: 'Nhà Bếp',
      flower_garden: 'Vườn Hoa',
      rose_garden: 'Vườn Hồng',
      in_the_car: 'Trong Ô Tô',
      in_car_luxury: 'Trong Xe Sang',
      stand_next_to_car_luxury: 'Đứng Cạnh Xe Sang',
      standing_by_door_car_luxury: 'Đứng Bên Cửa Xe Sang',
      driving_the_car: 'Lái Xe',
      on_moto: 'Trên Mô Tô',
      on_motorbike: 'Trên Xe Máy',
      on_motorbike_luxury: 'Trên Xe Máy Sang',
      pool: 'Hồ Bơi',
      infinity_pool: 'Hồ Bơi Vô Cực',
      under_swimming_pool: 'Dưới Hồ Bơi',
      gym: 'Phòng Tập Gym',
      gym_luxury: 'Phòng Gym Sang Trọng',
      paris: 'Paris',
      london: 'London',
      newyork: 'New York',
      hoan_kiem_lake: 'Hồ Hoàn Kiếm',
      lakeside: 'Bờ Hồ',
      eiffel_tower: 'Tháp Eiffel',
      liberties: 'Tượng Nữ Thần Tự Do',
      luxury_street: 'Phố Hàng Hiệu',
      tree_lined_streets: 'Đường Rợp Bóng Cây',
      phan_dinh_phung_street: 'Phố Phan Đình Phùng',
      urban_area: 'Khu Đô Thị',
      new_urban_area: 'Khu Đô Thị Mới',
      new_luxury_urban_area: 'Khu Đô Thị Mới Cao Cấp',
      luxury_urban_area: 'Khu Đô Thị Cao Cấp',
      hanoi_old_quarter: 'Phố Cổ Hà Nội',
      hanoi_opera_house: 'Nhà Hát Lớn Hà Nội',
      hanoi_streets: 'Đường Phố Hà Nội',
      saigon_streets: 'Đường Phố Sài Gòn',
      independence_palace: 'Dinh Độc Lập',
      under_big_building: 'Dưới Tòa Nhà Lớn',
      trang_tien_plaza_lobby: 'Sảnh Tràng Tiền Plaza',
      trang_tien_plaza_street: 'Phố Tràng Tiền Plaza',
      ngo_quyen_street: 'Phố Ngô Quyền',
      hanoi_post_office: 'Bưu Điện Hà Nội',
      hanoi_post_office_lobby: 'Sảnh Bưu Điện Hà Nội',
      park: 'Công Viên',
      park_bench: 'Ghế Đá Công Viên',
      university_campus: 'Sân Trường Đại Học',
      hust_campus: 'Sân Trường Bách Khoa',
      vnu_campus: 'Sân Trường Quốc Gia',
      vinuni_campus: 'Sân Trường Vin University',
      lecture_hall: 'Giảng Đường',
      university_lecture_hall: 'Giảng Đường Đại Học',
      podium: 'Bục Giảng',
      hanoi_flagpole: 'Cột Cờ Hà Nội',
      ben_thanh_market: 'Chợ Bến Thành',
      subway_station: 'Ga Tàu Điện Ngầm',
      hanoi_cathedral: 'Nhà Thờ Lớn Hà Nội',
      ho_chi_minh_mausoleum: 'Lăng Bác',
      abstract: 'Trừu Tượng',
      sunny: 'Nắng',
      raining: 'Mưa',
      very_sunny: 'Nắng Gắt',
      overcast: 'Nhiều Mây',
      bright_sunshine: 'Nắng Rực Rỡ',
      light_rain: 'Mưa Nhẹ',
      heavy_rain: 'Mưa To',
      fog: 'Sương Mù',
      snowing: 'Tuyết Rơi',
      sunrise: 'Bình Minh',
      sunset: 'Hoàng Hôn',
      dawn: 'Rạng Đông',
      morning: 'Buổi Sáng',
      yellow_sunshine: 'Nắng Vàng',
      strong_winds: 'Gió Mạnh',
      light_breeze: 'Gió Nhẹ',
      spring: 'Mùa Xuân',
      autumn: 'Mùa Thu',
      summer: 'Mùa Hè',
      winter: 'Mùa Đông',
      noon: 'Buổi Trưa',
      early_afternoon: 'Đầu Giờ Chiều',
      afternoon: 'Buổi Chiều',
      dusk: 'Chạng Vạng',
      night: 'Ban Đêm',
      evening: 'Buổi Tối',
      near_dawn: 'Gần Sáng',
      natural: 'Tự Nhiên',
      soft: 'Ánh Sáng Mềm',
      hard: 'Ánh Sáng Gắt',
      neon: 'Đèn Neon',
      golden_hour: 'Giờ Vàng',
      golden_hour_cinematic: 'Ánh Sáng Điện Ảnh Giờ Vàng',
      blue_hour: 'Giờ Xanh',
      sunrise_sunset: 'Bình Minh / Hoàng Hôn',
      midday_light: 'Ánh Sáng Giữa Ngày',
      shade_light: 'Ánh Sáng Trong Bóng Râm',
      key_light: 'Đèn Chính',
      fill_light: 'Đèn Phụ',
      back_light: 'Đèn Ngược',
      rim_light: 'Đèn Viền',
      hair_light: 'Đèn Tóc',
      side_light: 'Đèn Bên',
      top_light: 'Đèn Từ Trên Cao',
      low_light: 'Ánh Sáng Yếu',
      bottom_light: 'Đèn Từ Dưới',
      rembrandt_lighting: 'Ánh Sáng Rembrandt',
      split_lighting: 'Ánh Sáng Chia Đôi',
      butterfly_paramount_lighting: 'Ánh Sáng Bướm',
      loop_lighting: 'Ánh Sáng Vòng',
      silhouette: 'Ngược Sáng',
      low_key_lighting: 'Tông Tối',
      high_key_lighting: 'Tông Sáng',
      dramatic_lighting: 'Ánh Sáng Kịch Tính',
      glowing_blue_neon: 'Neon Xanh Dương Phát Sáng',
      reflective_surfaces: 'Bề Mặt Phản Chiếu',
      volumetric_lighting: 'Ánh Sáng Khối',
      crepuscular_rays_god_rays: 'Tia Sáng Rạng Đông',
      haze_mist_fog: 'Sương Mù / Màn Sương',
      caustics: 'Tụ Quang',
      subsurface_scattering_sss: 'Tán Xạ Dưới Bề Mặt',
      iridescence_pearlescent: 'Ánh Xà Cừ',
      candlelight: 'Ánh Nến',
      firelight: 'Ánh Lửa',
      bioluminescent: 'Phát Quang Sinh Học',
      tungsten_light: 'Đèn Tungsten',
      fluorescent_light: 'Đèn Huỳnh Quang',
      film_noir_lighting: 'Ánh Sáng Phim Đen',
      chiaroscuro: 'Tương Phản Sáng Tối',
      balanced_lighting: 'Ánh Sáng Cân Bằng',
      balanced_exposure: 'Phơi Sáng Cân Bằng',
      overexposure: 'Quá Sáng',
      underexposure: 'Thiếu Sáng',
      dynamic_range_balance: 'Cân Bằng Dải Tương Phản',
      white_balance: 'Cân Bằng Trắng',
      necklace: 'Dây Chuyền',
      pearl_necklace: 'Vòng Cổ Ngọc Trai',
      gold_necklace: 'Dây Chuyền Vàng',
      diamond_necklace: 'Dây Chuyền Kim Cương',
      accessories_luxury: 'Phụ Kiện Cao Cấp',
      womens_watches: 'Đồng Hồ Nữ',
      bracelet: 'Vòng Tay',
      beaded_bracelets: 'Vòng Hạt',
      shake_hands: 'Lắc Tay',
      diamond_bracelet: 'Vòng Tay Kim Cương',
      gold_bracelet: 'Vòng Tay Vàng',
      silver_bracelet: 'Vòng Tay Bạc',
      shoes: 'Giày',
      sneakers: 'Giày Thể Thao',
      high_heels: 'Giày Cao Gót',
      sandal: 'Sandal',
      slippers: 'Dép',
      high_top_shoes: 'Giày Cổ Cao',
      womens_boots: 'Bốt Nữ',
      high_boots: 'Bốt Cao Cổ',
      mens_shoes: 'Giày Nam',
      western_shoes: 'Giày Tây',
      claw_clips: 'Kẹp Càng Cua',
      jaw_clips: 'Kẹp Hàm',
      alice_bands: 'Băng Đô Alice',
      headbands: 'Băng Đô',
      scrunchies: 'Dây Buộc Tóc Vải',
      bobby_pins: 'Kẹp Tăm',
      hair_pins: 'Ghim Tóc',
      ribbons: 'Ruy Băng',
      hair_scarves: 'Khăn Lụa Buộc Tóc',
      hair_combs: 'Lược Cài Tóc',
      decorative_combs: 'Lược Trang Trí',
      tiaras: 'Vương Miện Nhỏ',
      crowns: 'Vương Miện',
      hairpieces: 'Tóc Giả Cài',
      hair_extensions: 'Tóc Nối',
      hair_clips_on_extensions: 'Tóc Nối Dạng Kẹp',
      buyao: 'Trâm Buyao',
      tassel_hairpins: 'Trâm Tua Rua',
      earrings: 'Khuyên Tai',
      ear_cuffs: 'Khuyên Vành Tai',
      ear_chains: 'Khuyên Tai Dây Xích',
      ear_cuff_chains: 'Khuyên Vành Tai Dây Xích',
      ear_jackets: 'Khuyên Tai Jacket',
      ear_climbers: 'Khuyên Tai Leo',
      ear_crawlers: 'Khuyên Tai Crawler',
      huggies: 'Khuyên Tai Ôm',
      hoop_earrings: 'Khuyên Tai Tròn',
      gold: 'Vàng',
      silver: 'Bạc',
      diamond: 'Kim Cương',
      quartz: 'Thạch Anh',
      amethyst: 'Thạch Anh Tím',
      crystal: 'Pha Lê',
      plastic: 'Nhựa',
      make_long: 'Làm Cho Dài Ra',
      make_short: 'Làm Cho Ngắn Lại',
      vase: 'Bình Hoa',
      christmas_decorations: 'Đồ Trang Trí Giáng Sinh',
      body_pillow: 'Gối Ôm',
      luxury_interior: 'Nội Thất Sang Trọng',
      lunar_new_year_decoration: 'Đồ Trang Trí Tết',
      wooden_table: 'Bàn Gỗ',
      wooden_chair: 'Ghế Gỗ',
      piano: 'Đàn Piano',
      wall_paintings: 'Tranh Treo Tường',
      bonsai_pots: 'Chậu Bonsai',
      antique_clocks: 'Đồng Hồ Cổ',
      antique_grandfather_clock: 'Đồng Hồ Quả Lắc Cổ',
      luxury_wooden_chair: 'Ghế Gỗ Sang Trọng',
      indoor_plants: 'Cây Trong Nhà',
      table_work: 'Bàn Làm Việc',
      dressing_table: 'Bàn Trang Điểm',
      luxury_sofa: 'Sofa Sang Trọng',
      wood_painting: 'Tranh Gỗ',
      wooden_art_painting: 'Tranh Nghệ Thuật Gỗ',
      famous_people_paintings: 'Tranh Người Nổi Tiếng',
      plant_pots: 'Chậu Cây',
      fish_tank: 'Bể Cá',
      aquarium: 'Thủy Cung',
      tea_table: 'Bàn Trà',
      natural_shades: 'Màu Tự Nhiên',
      black: 'Đen',
      dark_brown_espresso: 'Nâu Đậm / Espresso',
      medium_brown_chestnut: 'Nâu Vừa / Hạt Dẻ',
      light_brown_caramel: 'Nâu Sáng / Caramel',
      blonde: 'Vàng Hoe',
      platinum_blonde: 'Vàng Bạch Kim',
      golden_blonde: 'Vàng Óng',
      ash_blonde: 'Vàng Tro',
      honey_blonde: 'Vàng Mật Ong',
      ash_brown: 'Nâu Tro',
      smoky_gray_silver_ash: 'Xám Khói / Bạc Tro',
      ash_green: 'Xanh Rêu Tro',
      smoky_lavender_violet_ash: 'Oải Hương Khói / Tím Tro',
      copper_red: 'Đỏ Đồng',
      burgundy_wine_red: 'Đỏ Rượu Vang',
      reddish_brown: 'Nâu Đỏ',
      auburn: 'Nâu Vàng',
      pastel_pink_rose_gold: 'Hồng Pastel / Vàng Hồng',
      mint_baby_blue: 'Bạc Hà / Xanh Da Trời',
      peach_blonde: 'Vàng Đào',
      blue_navy_electric_blue: 'Xanh Dương / Xanh Navy',
      emerald_green_neon_green: 'Xanh Ngọc Lục Bảo / Xanh Neon',
      deep_purple_violet: 'Tím Đậm',
      fuchsia_magenta: 'Hồng Vân Anh / Đỏ Tươi',
      ombre: 'Ombre',
      balayage: 'Balayage',
      highlight_lowlight: 'Highlight / Lowlight',
      two_tone_peekaboo: 'Nhuộm Hai Tông / Peekaboo',
      ashy_gradient: 'Chuyển Màu Tro',
      platinum: 'Bạch Kim',
      shoulder_length: 'Ngang Vai',
      short_hair: 'Tóc Ngắn',
      high_bun: 'Búi Cao',
      long_hair: 'Tóc Dài',
      side_braids: 'Tết Một Bên',
      tomboy: 'Tomboy',
      wavy_lob: 'Lob Gợn Sóng',
      straight_lob: 'Lob Thẳng',
      layered_shoulder_length: 'Tóc Tỉa Lớp Ngang Vai',
      blunt_cut: 'Cắt Bằng',
      shoulder_length_with_bangs: 'Ngang Vai Có Mái',
      pixie_cut: 'Tóc Pixie',
      bob_cut: 'Tóc Bob',
      asymmetrical_bob: 'Bob Bất Đối Xứng',
      curly_bob: 'Bob Xoăn',
      french_bob: 'Bob Kiểu Pháp',
      classic_high_bun: 'Búi Cao Cổ Điển',
      loose_side_braid: 'Tết Lỏng Một Bên',
      messy_bun: 'Búi Rối',
      top_knot: 'Búi Đỉnh Đầu',
      half_up_half_down: 'Búi Nửa Đầu',
      braided_bun: 'Búi Tết',
      sleek_high_bun: 'Búi Cao Mượt',
      wavy_long_hair: 'Tóc Dài Gợn Sóng',
      curly_long_hair: 'Tóc Dài Xoăn',
      layered_long_hair: 'Tóc Dài Tỉa Lớp',
      straight_long_hair: 'Tóc Dài Thẳng',
      fishtail_side_braid: 'Tết Xương Cá Một Bên',
      dutch_side_braid: 'Tết Hà Lan Một Bên',
      messy_side_braid: 'Tết Rối Một Bên',
      side_braid_crown: 'Tết Vương Miện Một Bên',
      short_crop: 'Tóc Tém',
      undercut_pixie: 'Pixie Cạo Gáy',
      shaggy_short_cut: 'Tóc Ngắn Shag',
      two_block_haircut: 'Tóc Two-Block',
      buzz_cut: 'Tóc Húi Cua',
      space_buns: 'Búi Na Tra',
      afro_curly_natural: 'Tóc Xù Tự Nhiên',
      ponytail: 'Tóc Đuôi Ngựa',
      wolf_cut: 'Tóc Wolf Cut',
      shag_cut: 'Tóc Shag',
      curtain_bangs: 'Mái Rèm Cửa',
      looking_straight: 'Nhìn Thẳng',
      looking_at_camera: 'Nhìn Vào Máy Ảnh',
      looking_away: 'Nhìn Đi Chỗ Khác',
      looking_up: 'Nhìn Lên',
      looking_down: 'Nhìn Xuống',
      looking_sideways: 'Nhìn Nghiêng',
      over_the_shoulder_look: 'Nhìn Qua Vai',
      close_up_face_pose: 'Tạo Dáng Mặt Cận Cảnh',
      profile_pose: 'Tạo Dáng Nghiêng',
      eye_level: 'Ngang Tầm Mắt',
      low_angle: 'Góc Thấp',
      high_angle: 'Góc Cao',
      full_shot: 'Toàn Cảnh',
      overhead: 'Từ Trên Cao',
      dutch_angle: 'Góc Nghiêng',
      action: 'Hành Động',
      static_still: 'Tĩnh',
      group: 'Nhóm',
      couple: 'Cặp Đôi',
      telephoto: 'Tele',
      panorama: 'Toàn Cảnh (Panorama)',
      medium_distance: 'Khoảng Cách Trung Bình',
      ar_9_16: '9:16',
      ar_16_9: '16:9',
      ar_1_1: '1:1',
      ar_3_4: '3:4',
      bokeh: 'Xóa Phông',
      lens_flare: 'Lóa Ống Kính',
      film_grain: 'Nhiễu Hạt Phim',
      vintage: 'Cổ Điển',
      rim_light_edge_light: 'Đèn Viền',
      spotlight: 'Đèn Sân Khấu',
      backlight_hair_light: 'Đèn Tóc',
      accent_light: 'Đèn Nhấn',
      practical_light: 'Ánh Sáng Thực Tế',
      motivated_light: 'Ánh Sáng Có Chủ Đích',
      iq_phase_one_xf_iq4_150mp: 'Phase One XF IQ4 150MP',
      iq_schneider_80mm_f2_8: 'Schneider Kreuznach 80mm f/2.8',
      iq_iso_80: 'ISO 80',
      iq_iso_100: 'ISO 100',
      iq_1_1000s: '1/1000s',
      iq_16_bit_raw: '16-bit RAW',
      iq_151mp: '151MP',
      iq_35mm_ls_f3_5: '35 mm LS f/3.5',
      iq_110mm_ls_f2_8: '110 mm LS f/2.8',
      iq_120mm_ls_f4: '120 mm LS f/4',
      iq_240mm_ls_f4_5: '240 mm LS f/4.5',
      iq_schneider_150mm_ls_f2_8: 'Schneider Kreuznach 150 mm LS f/2.8',
      iq_sony_a7r_iv: 'Sony a7R IV',
      iq_85mm_f1_4: 'Ống Kính 85mm f/1.4',
      iq_sony_alpha_ilce_1m2: 'Sony-alpha-ilce-1m2',
      iq_sony_fe_600mm_f4: 'Sony FE 600mm f/4 GM OSS',
      iq_sony_fe_200_600mm: 'Sony FE 200-600mm f/5.6-6.3 G OSS',
      iq_sony_fe_70_200mm: 'Sony FE 70-200mm f/2.8 GM OSS',
      iq_8k_editorial: 'Chất Lượng Biên Tập 8K',
      iq_high_res_surreal: 'Ảnh Siêu Thực Độ Phân Giải Cao',
      iq_hyper_realistic: 'Siêu Chân Thực',
      iq_ultra_detailed: 'Siêu Chi Tiết',
      iq_close_up_portrait: 'Chân Dung Cận Cảnh',
      iq_razor_sharp: 'Chi Tiết Sắc Như Dao Cạo',
      iq_breathtaking: 'Ngoạn Mục',
      iq_ultrawide_landscape: 'Ảnh Phong Cảnh Siêu Rộng',
      iq_hdr: 'HDR (Dải Tương Phản Động Mở Rộng)',
      iq_cinematic: 'Điện Ảnh',
      iq_epic_scale: 'Tỷ Lệ Hùng Vĩ',
      iq_high_detail: 'Chi Tiết Cao',
      iq_masterpiece: 'Kiệt Tác',
      iq_pro_studio_shot: 'Ảnh Sản Phẩm Chuyên Nghiệp',
      iq_minimalist_selective_focus: 'Phong Cách Tối Giản, Lấy Nét Chọn Lọc',
      iq_shallow_dof: 'Độ Sâu Trường Ảnh Nông',
      iq_commercial_photography: 'Nhiếp Ảnh Thương Mại',
      iq_cyberpunk_aesthetic: 'Thẩm Mỹ Cyberpunk',
      iq_moody_atmosphere: 'Không Khí Trầm Lắng',
      iq_cinematic_wide_shot: 'Cảnh Rộng Điện Ảnh',
      iq_intricate_details: 'Chi Tiết Phức Tạp',
      iq_unreal_engine_5: 'Kết Xuất Bằng Unreal Engine 5',
      iq_octane_render: 'Kết Xuất Octane',
  }
};

const getControlOptions = (t: (key: string) => string): TransformedControlOption[] => {
    return controlOptionsData.map(option => ({
        ...option,
        label: t(option.labelKey),
        options: option.optionKeys.map(key => ({ key, label: t(key) || key })),
    }));
};

interface GeneratedConcept {
  id: number;
  src: string;
  technicalDrawing: string | null;
  fashionIllustration: string | null;
  isSketching: boolean;
  sketchingError: string | null;
  
  patterns: GeneratedPatterns | null;
  patternInputs: PatternInputs | null;
  fabricEstimates: FabricEstimates | null;
  isPatterning: boolean;
  patterningError: string | null;
  
  markerLayoutInputs: MarkerLayoutInputs;
  markerLayoutResult: MarkerLayoutResult | null;
  isGeneratingMarkerLayout: boolean;
  markerLayoutError: string | null;
  
  consumptionInputs: ConsumptionInputs;
  consumptionResult: ConsumptionResult | null;
  isCalculatingConsumption: boolean;
  consumptionError: string | null;
}

const initialCustomizationState: CustomizationState = {
  prompt: '',
  imageType: 'full_body',
  pose: 'standing_straight',
  handPose: 'none',
  handsHoldingObject: 'none',
  emotion: 'casual',
  makeUpModel: 'default',
  background: 'studio',
  backgroundImage: null,
  weather: 'sunny',
  timing: 'morning',
  lighting: 'natural',
  lightingBalance: 'balanced_lighting',
  neckAccessories: 'none',
  handAccessories: 'none',
  footAccessories: 'none',
  hairAccessories: ['none'],
  earAccessories: ['none'],
  sleeveLength: 'none',
  garmentLength: 'none',
  decorAccessories: ['none'],
  hairColor: 'none',
  hairStyle: 'none',
  gazeDirection: 'looking_at_camera',
  cameraAngle: 'eye_level',
  aspectRatio: 'default',
  specialEffects: 'none',
  materialImage: null,
  changeColor: null,
  imageQuality: [
    'iq_phase_one_xf_iq4_150mp',
    'iq_iso_100',
    'iq_151mp',
    'iq_240mm_ls_f4_5',
    'iq_ultra_detailed',
    'iq_hyper_realistic',
    'iq_8k_editorial',
  ],
};

const initialMarkerLayoutInputs: MarkerLayoutInputs = {
    fabricWidth: '1.5',
    fabricLength: '10',
};

const initialConsumptionInputs: ConsumptionInputs = {
    fabricWidth: '1.5',
    fabricLength: '10',
    estFabricS: '1.2',
    modelHeight: '165',
    modelWeight: '50',
    modelBust: '84',
    modelWaist: '64',
    modelHips: '90',
    sleeveLength: '58',
    garmentLength: '100',
    qtyS: '5',
    qtyM: '5',
    qtyL: '5',
    qtyXL: '2',
    qtyXXL: '1',
    lossShrinkage: '2',
    lossDefects: '2',
    lossSpreading: '1',
};


const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

const LoadingPlaceholder: React.FC<{ title: string }> = ({ title }) => {
    const [progress, setProgress] = useState(0);
    const progressIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
        }
        progressIntervalRef.current = window.setInterval(() => {
            setProgress(prev => {
                if (prev >= 95) {
                    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
                    return 95;
                }
                const increment = prev < 80 ? 4 : 2;
                return prev + increment;
            });
        }, 200);

        return () => {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }
        };
    }, []);

    return (
        <div className="bg-background-soft rounded-lg p-4 flex flex-col justify-center items-center aspect-square gap-2">
            <CircularProgress progress={progress} />
            <p className="text-sm font-semibold text-text-secondary text-center">{title}</p>
        </div>
    );
};

// --- Pattern Input Modal Component ---
interface PatternInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (inputs: PatternInputs) => void;
  isPatterning: boolean;
  t: (key: string) => string;
}

const initialPatternInputs: PatternInputs = {
  height: '160',
  weight: '50',
  bust: '82',
  waist: '64',
  hips: '88',
  sleeveLength: '57',
  garmentLength: '100',
  additionalInfo: '',
  garmentType: ['váy liền thân'],
};

const PatternInputModal: React.FC<PatternInputModalProps> = ({ isOpen, onClose, onSubmit, isPatterning, t }) => {
  const [inputs, setInputs] = useState<PatternInputs>(initialPatternInputs);
  const garmentTypes = ['áo', 'quần', 'chân váy', 'váy liền thân', 'cả bộ'];


  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);
  
  if (!isOpen) return null;
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  };

  const handleGarmentTypeChange = (type: string) => {
    setInputs(prev => {
        const newGarmentType = prev.garmentType.includes(type)
            ? prev.garmentType.filter(t => t !== type)
            : [...prev.garmentType, type];
        
        if (newGarmentType.length === 0) {
            return prev;
        }

        return { ...prev, garmentType: newGarmentType };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(inputs);
  };
  
  const fields = [
      { id: 'height' as keyof PatternInputs, label: t('height'), unit: 'cm' },
      { id: 'weight' as keyof PatternInputs, label: t('weight'), unit: 'kg' },
      { id: 'bust' as keyof PatternInputs, label: `${t('bust')} (Vòng 1)`, unit: 'cm' },
      { id: 'waist' as keyof PatternInputs, label: `${t('waist')} (Vòng 2)`, unit: 'cm' },
      { id: 'hips' as keyof PatternInputs, label: `${t('hips')} (Vòng 3)`, unit: 'cm' },
      { id: 'sleeveLength' as keyof PatternInputs, label: t('sleeveLen'), unit: 'cm' },
      { id: 'garmentLength' as keyof PatternInputs, label: t('garmentLen'), unit: 'cm' },
  ];

  return (
    <div 
      className="fixed inset-0 bg-background-main/80 backdrop-blur-sm flex justify-center items-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="bg-background-panel border border-border-subtle rounded-xl p-6 w-full max-w-lg mx-auto text-text-primary shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-3xl font-serif mb-4 text-center text-text-primary">{t('patternModalTitle')}</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map(field => (
                <div key={field.id}>
                  <label htmlFor={field.id} className="block text-sm font-semibold text-text-primary mb-1">{field.label}</label>
                  <div className="relative">
                    <input
                      type="number"
                      id={field.id}
                      name={field.id}
                      value={inputs[field.id as keyof Omit<PatternInputs, 'additionalInfo' | 'garmentType'>]}
                      onChange={handleChange}
                      className="w-full bg-background-input border border-border-subtle rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent pr-10"
                      required
                    />
                    <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-text-tertiary">{field.unit}</span>
                  </div>
                </div>
            ))}
          </div>
          <div className="mt-4">
              <label className="block text-sm font-semibold text-text-primary mb-2">{t('garmentType')}</label>
              <div className="grid grid-cols-3 lg:grid-cols-5 gap-2">
                {garmentTypes.map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleGarmentTypeChange(type)}
                    className={`px-3 py-2 text-xs rounded-lg transition-colors duration-200 ease-in-out truncate ${
                      inputs.garmentType.includes(type)
                        ? 'bg-accent text-accent-text font-semibold'
                        : 'bg-background-input border border-border-subtle text-text-secondary hover:bg-background-soft'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
          </div>
          <div className="mt-4">
              <label htmlFor="additionalInfo" className="block text-sm font-semibold text-text-primary mb-1">{t('provideInfo')}</label>
              <textarea
                id="additionalInfo"
                name="additionalInfo"
                value={inputs.additionalInfo}
                onChange={handleChange}
                rows={3}
                className="w-full bg-background-input border border-border-subtle rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent"
                placeholder={t('provideInfoPlaceholder')}
              />
          </div>
          <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="bg-background-panel border border-border-subtle hover:bg-background-soft text-text-primary font-bold py-2 px-4 rounded-lg transition-colors">
                  {t('cancel')}
              </button>
              <button type="submit" disabled={isPatterning || inputs.garmentType.length === 0} className="bg-accent hover:bg-accent-hover disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-accent-text font-bold py-2 px-4 rounded-lg transition-colors">
                  {isPatterning ? t('patterning') : t('patternNow')}
              </button>
          </div>
        </form>
      </div>
    </div>
  );
};

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [language, setLanguage] = useState('vi');
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const t = useCallback((key: string): string => {
    const langTranslations = translations[language] || translations.en;
    return langTranslations[key] || translations.en[key] || key;
  }, [language]);

  const translatedControlOptions = useMemo(() => getControlOptions(t), [t]);
  
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const [originalModelImage, setOriginalModelImage] = useState<string | null>(null);
  const [separatedOutfitImage, setSeparatedOutfitImage] = useState<string | null>(null);
  const [newModelImage, setNewModelImage] = useState<string | null>(null);
  const [customizations, setCustomizations] = useState<CustomizationState>(initialCustomizationState);

  const [generatedConcepts, setGeneratedConcepts] = useState<GeneratedConcept[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [isSeparating, setIsSeparating] = useState(false);
  const [separationProgress, setSeparationProgress] = useState(0);
  const progressIntervalRef = useRef<number | null>(null);

  const [previewImageSrc, setPreviewImageSrc] = useState<string | null>(null);
  
  const [isPatternModalOpen, setIsPatternModalOpen] = useState(false);
  const [conceptIdForPatterning, setConceptIdForPatterning] = useState<number | null>(null);

  const newModelUploaderRef = useRef<ImageUploaderHandles>(null);
  const outfitUploaderRef = useRef<HTMLInputElement>(null);

  const setCustomization = useCallback((field: keyof CustomizationState, value: any) => {
    setCustomizations(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSeparateOutfit = useCallback(async () => {
    if (!originalModelImage) {
      setError("Please upload an original model image first.");
      return;
    }
    setError(null);
    setIsSeparating(true);
    setSeparationProgress(0);
    setSeparatedOutfitImage(null);

    if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
    }

    progressIntervalRef.current = window.setInterval(() => {
        setSeparationProgress(prev => {
            if (prev >= 95) {
                if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
                return 95;
            }
            const increment = prev < 80 ? 5 : 2;
            return prev + increment;
        });
    }, 150);

    try {
      const outfitImage = await separateOutfitFromImage(originalModelImage);
      setSeparatedOutfitImage(outfitImage);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      setSeparationProgress(100);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to separate outfit.");
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      setSeparationProgress(0);
    } finally {
      setTimeout(() => {
          setIsSeparating(false);
      }, 500);
    }
  }, [originalModelImage]);

  const handleUseOriginalAsNewModel = useCallback(() => {
    setNewModelImage(originalModelImage);
  }, [originalModelImage]);

  const handleOutfitUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setSeparatedOutfitImage(base64);
      } catch (error) {
        console.error("Error converting outfit file to base64", error);
        setError("Failed to upload outfit image.");
      }
    }
  }, []);

  const handleGenerateImages = useCallback(async () => {
    if (!originalModelImage && !newModelImage) {
      setError("Please provide at least one model image (Original or New).");
      return;
    }

    setError(null);
    setIsLoading(true);
    setLoadingMessage(t('generatingMessage'));
    setGeneratedConcepts([]);

    try {
      const images = await generateFashionImage({
        originalModelImage,
        separatedOutfitImage,
        newModelImage,
        customizations
      });
      const newConcepts: GeneratedConcept[] = images.map((image, index) => ({
          id: Date.now() + index,
          src: image,
          technicalDrawing: null,
          fashionIllustration: null,
          isSketching: false,
          sketchingError: null,
          patterns: null,
          patternInputs: null,
          fabricEstimates: null,
          isPatterning: false,
          patterningError: null,
          markerLayoutInputs: { ...initialMarkerLayoutInputs },
          markerLayoutResult: null,
          isGeneratingMarkerLayout: false,
          markerLayoutError: null,
          consumptionInputs: { ...initialConsumptionInputs },
          consumptionResult: null,
          isCalculatingConsumption: false,
          consumptionError: null,
      }));
      setGeneratedConcepts(newConcepts);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to generate images.");
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [originalModelImage, separatedOutfitImage, newModelImage, customizations, t]);

  const handleGenerateSketches = useCallback(async (conceptId: number) => {
    const concept = generatedConcepts.find(c => c.id === conceptId);
    if (!concept) return;

    setGeneratedConcepts(prev => prev.map(c =>
      c.id === conceptId ? { ...c, isSketching: true, sketchingError: null, technicalDrawing: null, fashionIllustration: null } : c
    ));

    try {
        const sketches = await generateSketchesFromModel(concept.src);
        setGeneratedConcepts(prev => prev.map(c =>
          c.id === conceptId ? { ...c, isSketching: false, ...sketches } : c
        ));
    } catch (e: any) {
        console.error(e);
        setGeneratedConcepts(prev => prev.map(c =>
          c.id === conceptId ? { ...c, isSketching: false, sketchingError: e.message || "Failed to generate sketches." } : c
        ));
    }
  }, [generatedConcepts]);
  
  const handleOpenPatternModal = useCallback((conceptId: number) => {
    setConceptIdForPatterning(conceptId);
    setIsPatternModalOpen(true);
  }, []);

  const handleGeneratePatterns = useCallback(async (inputs: PatternInputs) => {
    if (!conceptIdForPatterning) return;

    const concept = generatedConcepts.find(c => c.id === conceptIdForPatterning);
    if (!concept) return;

    setGeneratedConcepts(prev => prev.map(c =>
      c.id === conceptIdForPatterning ? { ...c, isPatterning: true, patterningError: null, patterns: null, fabricEstimates: null } : c
    ));
    
    setIsPatternModalOpen(false);

    try {
        const { patterns, fabricEstimates } = await generatePatternModels(concept.src, inputs);
        setGeneratedConcepts(prev => prev.map(c =>
          c.id === conceptIdForPatterning ? { ...c, isPatterning: false, patterns, fabricEstimates, patternInputs: inputs } : c
        ));
    } catch (e: any) {
        console.error(e);
        setGeneratedConcepts(prev => prev.map(c =>
          c.id === conceptIdForPatterning ? { ...c, isPatterning: false, patterningError: e.message || "Failed to generate patterns." } : c
        ));
    } finally {
        setConceptIdForPatterning(null);
    }
  }, [generatedConcepts, conceptIdForPatterning]);

  const handleMarkerLayoutInputChange = useCallback((conceptId: number, field: keyof MarkerLayoutInputs, value: string) => {
      setGeneratedConcepts(prev => prev.map(c => {
          if (c.id === conceptId) {
              return { ...c, markerLayoutInputs: { ...c.markerLayoutInputs, [field]: value } };
          }
          return c;
      }));
  }, []);

  const handleConsumptionInputChange = useCallback((conceptId: number, field: keyof ConsumptionInputs, value: string) => {
      setGeneratedConcepts(prev => prev.map(c => {
          if (c.id === conceptId) {
              return { ...c, consumptionInputs: { ...c.consumptionInputs, [field]: value } };
          }
          return c;
      }));
  }, []);

  const handleGenerateMarkerLayout = useCallback(async (conceptId: number) => {
      const concept = generatedConcepts.find(c => c.id === conceptId);
      if (!concept || !concept.patterns) {
        setGeneratedConcepts(prev => prev.map(c => c.id === conceptId ? { ...c, markerLayoutError: "Patterns must be generated first." } : c));
        return;
      };

      setGeneratedConcepts(prev => prev.map(c => 
          c.id === conceptId ? { ...c, isGeneratingMarkerLayout: true, markerLayoutError: null, markerLayoutResult: null } : c
      ));

      try {
          const result = await generateMarkerLayout({
              base64ModelImage: concept.src,
              patterns: concept.patterns,
              inputs: concept.markerLayoutInputs,
          });
          setGeneratedConcepts(prev => prev.map(c => 
              c.id === conceptId ? { ...c, isGeneratingMarkerLayout: false, markerLayoutResult: result } : c
          ));
      } catch (e: any) {
          console.error(e);
          setGeneratedConcepts(prev => prev.map(c => 
              c.id === conceptId ? { ...c, isGeneratingMarkerLayout: false, markerLayoutError: e.message || "Failed to generate layout." } : c
          ));
      }
  }, [generatedConcepts]);

   const handleCalculateConsumption = useCallback(async (conceptId: number) => {
      const concept = generatedConcepts.find(c => c.id === conceptId);
      if (!concept || !concept.patterns || !concept.patternInputs) {
        setGeneratedConcepts(prev => prev.map(c => c.id === conceptId ? { ...c, consumptionError: "Patterns and garment type must be set first." } : c));
        return;
      };

      setGeneratedConcepts(prev => prev.map(c => 
          c.id === conceptId ? { ...c, isCalculatingConsumption: true, consumptionError: null, consumptionResult: null } : c
      ));

      try {
          const result = await calculateConsumption({
              base64ModelImage: concept.src,
              patterns: concept.patterns,
              inputs: concept.consumptionInputs,
              garmentType: concept.patternInputs.garmentType,
          });
          setGeneratedConcepts(prev => prev.map(c => 
              c.id === conceptId ? { ...c, isCalculatingConsumption: false, consumptionResult: result } : c
          ));
      } catch (e: any) {
          console.error(e);
          setGeneratedConcepts(prev => prev.map(c => 
              c.id === conceptId ? { ...c, isCalculatingConsumption: false, consumptionError: e.message || "Failed to generate layout." } : c
          ));
      }
  }, [generatedConcepts]);

  const handleDeleteConcept = useCallback((conceptId: number) => {
      setGeneratedConcepts(prev => prev.filter(c => c.id !== conceptId));
  }, []);

  const handleDeleteSketch = useCallback((conceptId: number, sketchType: 'technicalDrawing' | 'fashionIllustration') => {
      setGeneratedConcepts(prev => prev.map(c => 
          c.id === conceptId ? { ...c, [sketchType]: null } : c
      ));
  }, []);

  const handleDeletePattern = useCallback((conceptId: number, patternType: keyof Omit<GeneratedPatterns, 'gradingPatterns'>) => {
      setGeneratedConcepts(prev => prev.map(c => {
          if (c.id === conceptId && c.patterns) {
              return { ...c, patterns: { ...c.patterns, [patternType]: null } };
          }
          return c;
      }));
  }, []);
  
  const handleDeleteGradingPattern = useCallback((conceptId: number, size: GarmentSize) => {
      setGeneratedConcepts(prev => prev.map(c => {
          if (c.id === conceptId && c.patterns) {
              const newGradingPatterns = { ...c.patterns.gradingPatterns, [size]: null };
              return { ...c, patterns: { ...c.patterns, gradingPatterns: newGradingPatterns } };
          }
          return c;
      }));
  }, []);

  const handleNextPreview = useCallback(() => {
    if (!previewImageSrc || generatedConcepts.length <= 1) return;
    
    const currentIndex = generatedConcepts.findIndex(c => c.src === previewImageSrc);
    if (currentIndex > -1) {
        const nextIndex = (currentIndex + 1) % generatedConcepts.length;
        setPreviewImageSrc(generatedConcepts[nextIndex].src);
    }
  }, [previewImageSrc, generatedConcepts]);

  const handlePrevPreview = useCallback(() => {
    if (!previewImageSrc || generatedConcepts.length <= 1) return;

    const currentIndex = generatedConcepts.findIndex(c => c.src === previewImageSrc);
    if (currentIndex > -1) {
        const prevIndex = (currentIndex - 1 + generatedConcepts.length) % generatedConcepts.length;
        setPreviewImageSrc(generatedConcepts[prevIndex].src);
    }
  }, [previewImageSrc, generatedConcepts]);


  const conceptsForSketchSection = generatedConcepts.filter(c => c.isSketching || c.technicalDrawing || c.fashionIllustration);
  const conceptsForPatternSection = generatedConcepts.filter(c => c.isPatterning || c.patterns);

  const basePatternLabels: Record<keyof Omit<GeneratedPatterns, 'gradingPatterns'>, string> = {
    patternDraft: 'Pattern Draft',
    paperPattern: 'Paper Pattern / Hard Pattern',
    basicBlock: 'Basic Block / Sloper',
    patternPieces: 'Pattern Pieces',
  };

  const consumptionInputGroups: { titleKey: string; fields: { id: keyof ConsumptionInputs, labelKey: string, unit: string, step: string }[] }[] = [
    {
      titleKey: 'fabricProductionGoals',
      fields: [
        { id: 'fabricWidth', labelKey: 'fabricWidth', unit: 'm', step: '0.1' },
        { id: 'fabricLength', labelKey: 'fabricLength', unit: 'm', step: '0.1' },
        { id: 'qtyS', labelKey: 'qtyS', unit: 'pcs', step: '1' },
        { id: 'qtyM', labelKey: 'qtyM', unit: 'pcs', step: '1' },
        { id: 'qtyL', labelKey: 'qtyL', unit: 'pcs', step: '1' },
        { id: 'qtyXL', labelKey: 'qtyXL', unit: 'pcs', step: '1' },
        { id: 'qtyXXL', labelKey: 'qtyXXL', unit: 'pcs', step: '1' },
      ],
    },
    {
      titleKey: 'referenceModel',
      fields: [
        { id: 'modelHeight', labelKey: 'height', unit: 'cm', step: '1' },
        { id: 'modelWeight', labelKey: 'weight', unit: 'kg', step: '1' },
        { id: 'modelBust', labelKey: 'bust', unit: 'cm', step: '1' },
        { id: 'modelWaist', labelKey: 'waist', unit: 'cm', step: '1' },
        { id: 'modelHips', labelKey: 'hips', unit: 'cm', step: '1' },
        { id: 'sleeveLength', labelKey: 'sleeveLen', unit: 'cm', step: '1' },
        { id: 'garmentLength', labelKey: 'garmentLen', unit: 'cm', step: '1' },
        { id: 'estFabricS', labelKey: 'estFabricS', unit: 'm', step: '0.1' },
      ],
    },
     {
      titleKey: 'lossRateFactors',
      fields: [
        { id: 'lossShrinkage', labelKey: 'lossShrinkage', unit: '%', step: '1' },
        { id: 'lossDefects', labelKey: 'lossDefects', unit: '%', step: '1' },
        { id: 'lossSpreading', labelKey: 'lossSpreading', unit: '%', step: '1' },
      ],
    },
  ];

  const isConceptPreview = previewImageSrc && generatedConcepts.some(c => c.src === previewImageSrc);

  return (
    <div className="bg-background-main text-text-primary min-h-screen font-sans">
      <main className="container mx-auto p-4 lg:p-8">
        <header className="text-center mb-8 relative">
            <h1 className="text-4xl lg:text-6xl font-serif tracking-tight text-text-primary">
                {t('headerTitle')}
            </h1>
            <div className="absolute top-0 right-0 flex items-center gap-2 sm:gap-4">
              <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-full text-text-secondary hover:bg-background-soft transition-colors" aria-label={t('toggleTheme')}>
                  {theme === 'dark' ? (
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  ) : (
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                  )}
              </button>
              <div className="relative" ref={langDropdownRef}>
                  <button onClick={() => setIsLangDropdownOpen(prev => !prev)} className="p-2 rounded-full text-text-secondary hover:bg-background-soft transition-colors" aria-label={t('selectLanguage')}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </button>
                  {isLangDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-background-panel border border-border-subtle rounded-lg shadow-lg z-10 overflow-hidden">
                          {Object.entries(languages).map(([code, name]) => (
                              <button
                                  key={code}
                                  onClick={() => { setLanguage(code); setIsLangDropdownOpen(false); }}
                                  className={`block w-full text-left px-4 py-2 text-sm ${language === code ? 'bg-accent text-accent-text' : 'text-text-primary hover:bg-background-soft'}`}
                              >
                                  {name}
                              </button>
                          ))}
                      </div>
                  )}
              </div>
            </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* LEFT COLUMN - CONTROLS */}
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ImageUploader title={t('originalModel')} imageSrc={originalModelImage} setImageSrc={setOriginalModelImage} t={t}>
                 <div className="flex flex-col gap-2">
                    <button onClick={handleSeparateOutfit} disabled={!originalModelImage || isLoading || isSeparating} className="w-full bg-accent hover:bg-accent-hover disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-accent-text font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                      {isSeparating ? t('separating') : t('separateOutfit')}
                    </button>
                    <button onClick={handleUseOriginalAsNewModel} disabled={!originalModelImage || isLoading || isSeparating} className="w-full bg-background-panel border border-border-subtle hover:bg-background-soft disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-text-primary font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                      {t('useAsNewModel')}
                    </button>
                 </div>
              </ImageUploader>
              
               <div className="bg-background-panel border border-border-subtle rounded-xl p-6 flex flex-col min-h-[300px] lg:min-h-[400px] shadow-sm">
                  <h2 className="text-2xl font-serif text-text-primary mb-4">{t('separatedOutfit')}</h2>
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    ref={outfitUploaderRef}
                    onChange={handleOutfitUpload}
                    className="hidden"
                  />
                  <div className="flex-grow flex justify-center items-center relative group">
                    {isSeparating ? (
                        <div className="flex flex-col items-center gap-4 text-center">
                            <CircularProgress progress={separationProgress} />
                            <p className="text-text-secondary">{t('separatingOutfit')}</p>
                        </div>
                    ) : separatedOutfitImage ? (
                      <>
                        <img src={separatedOutfitImage} alt="Separated Outfit" className="w-full h-full object-contain rounded-lg"/>
                        <div className="absolute inset-0 bg-black/70 flex justify-center items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg">
                          <a href={separatedOutfitImage} download="separated-outfit.png" className="bg-accent hover:bg-accent-hover text-accent-text p-3 rounded-full transition-colors" title={t('downloadOutfit')}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          </a>
                          <button onClick={() => outfitUploaderRef.current?.click()} className="bg-background-soft hover:bg-border-subtle/60 text-text-primary p-3 rounded-full transition-colors" title={t('changeOutfit')}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                          </button>
                          <button onClick={() => setSeparatedOutfitImage(null)} className="bg-danger hover:bg-danger-hover text-white p-3 rounded-full transition-colors" title={t('clearOutfit')}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center text-text-secondary p-4 w-full h-full flex flex-col justify-center items-center rounded-xl border-2 border-dashed border-border-subtle">
                        <p className="mb-4">{t('outfitPlaceholder')}</p>
                        <button onClick={() => outfitUploaderRef.current?.click()} className="bg-background-panel border border-border-subtle hover:bg-background-soft text-text-primary font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                            {t('uploadOutfit')}
                        </button>
                      </div>
                    )}
                  </div>
               </div>
            </div>

            <ImageUploader ref={newModelUploaderRef} title={t('newModel')} imageSrc={newModelImage} setImageSrc={setNewModelImage} t={t} />

            <AdvancedControls customizations={customizations} setCustomization={setCustomization} t={t} options={translatedControlOptions} />

            <button onClick={handleGenerateImages} disabled={isLoading || isSeparating} className="w-full text-lg bg-accent hover:bg-accent-hover disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-accent-text font-bold py-3 px-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl">
              {isLoading ? loadingMessage : t('generateImages')}
            </button>
          </div>

          {/* RIGHT COLUMN - RESULTS */}
          <div className="flex flex-col gap-8">
            <div className="bg-background-panel border border-border-subtle rounded-xl p-6 flex flex-col min-h-[600px] shadow-sm">
              <h2 className="text-2xl font-serif text-text-primary mb-4">{t('generatedConcepts')}</h2>
              {isLoading && (
                <div className="flex flex-col justify-center items-center flex-grow text-center">
                  <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="mt-4 text-text-secondary">{loadingMessage || t('processing')}</p>
                </div>
              )}
              {error && (
                <div className="flex justify-center items-center flex-grow text-center">
                    <div className="bg-danger/10 border border-danger/50 text-danger px-4 py-3 rounded-xl" role="alert">
                      <strong className="font-bold">{t('errorPrefix')}</strong>
                      <span className="block sm:inline">{error}</span>
                    </div>
                </div>
              )}
              {!isLoading && !error && generatedConcepts.length === 0 && (
                  <div className="flex justify-center items-center flex-grow text-center text-text-secondary">
                      <p>{t('conceptsPlaceholder')}</p>
                  </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {generatedConcepts.map((concept) => (
                  <div key={concept.id} className="flex flex-col gap-3 p-2 bg-background-soft rounded-xl border border-border-subtle">
                      <div className="rounded-lg overflow-hidden group relative">
                        <img src={concept.src} alt={`Generated concept ${concept.id}`} className="w-full h-full object-cover" />
                          <div className="absolute top-2 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <button onClick={() => handleDeleteConcept(concept.id)} className="bg-black/60 hover:bg-danger/90 text-white p-2 rounded-full transition-all focus:opacity-100" aria-label={t('deleteConcept')} title={t('deleteConcept')}>
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                              </button>
                          </div>
                          <div className="absolute bottom-2 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <button onClick={() => setPreviewImageSrc(concept.src)} className="bg-black/60 hover:bg-accent/90 text-white p-2 rounded-full transition-all focus:opacity-100" aria-label={t('previewImage')} title={t('previewImage')}>
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                              </button>
                              <a href={concept.src} download={`generated-image-${concept.id}.png`} className="bg-black/60 hover:bg-accent/90 text-white p-2 rounded-full transition-all focus:opacity-100" aria-label={t('downloadImage')} title={t('downloadImage')}>
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                  </svg>
                              </a>
                         </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => handleGenerateSketches(concept.id)} disabled={concept.isSketching || isLoading} className="w-full bg-teal-600 hover:bg-teal-500 disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm">
                          {concept.isSketching ? t('sketching') : t('flatSketch')}
                        </button>
                        <button onClick={() => handleOpenPatternModal(concept.id)} disabled={concept.isPatterning || isLoading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm">
                          {concept.isPatterning ? t('patterning') : t('pattern')}
                        </button>
                      </div>

                      {concept.sketchingError && (
                        <div className="bg-danger/10 border border-danger/50 text-danger px-3 py-2 rounded-lg text-sm mt-2" role="alert">
                            <strong>{t('errorPrefix')}</strong><span>{concept.sketchingError}</span>
                        </div>
                      )}
                      {concept.patterningError && (
                        <div className="bg-danger/10 border border-danger/50 text-danger px-3 py-2 rounded-lg text-sm mt-2" role="alert">
                            <strong>{t('errorPrefix')}</strong><span>{concept.patterningError}</span>
                        </div>
                      )}
                  </div>
                ))}
              </div>
            </div>

            {conceptsForSketchSection.length > 0 && (
              <div className="bg-background-panel border border-border-subtle rounded-xl p-6 flex flex-col shadow-sm">
                <h2 className="text-2xl font-serif text-text-primary mb-4">{t('fashionFlatSketch')}</h2>
                <div className="flex flex-col gap-6">
                  {conceptsForSketchSection.map((concept) => (
                    <div key={`sketch-group-${concept.id}`} className="p-3 bg-background-soft rounded-xl border border-border-subtle">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <h3 className="text-lg font-serif text-text-secondary text-center mb-2">{t('sourceConcept')}</h3>
                                <div className="rounded-lg overflow-hidden group relative">
                                    <img src={concept.src} alt={`Source Concept ${concept.id}`} className="w-full h-full object-cover" />
                                </div>
                            </div>
                            
                            {concept.isSketching ? (
                                <>
                                  <LoadingPlaceholder title={t('technicalDrawing')} />
                                  <LoadingPlaceholder title={t('fashionIllustration')} />
                                </>
                            ) : (
                                <>
                                    {concept.technicalDrawing && (
                                        <div className="flex flex-col gap-2">
                                            <h3 className="text-lg font-serif text-text-secondary text-center">{t('technicalDrawing')}</h3>
                                            <div className="rounded-lg overflow-hidden group relative bg-background-panel flex-grow">
                                                <img src={concept.technicalDrawing} alt="Technical Drawing" className="w-full h-full object-contain" />
                                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => setPreviewImageSrc(concept.technicalDrawing!)} className="text-white hover:text-blue-400 p-2 bg-black/60 rounded-full" title={t('previewImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></button>
                                                    <a href={concept.technicalDrawing} download={`technical-drawing-${concept.id}.png`} className="text-white hover:text-blue-400 p-2 bg-black/60 rounded-full" title={t('downloadImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></a>
                                                    <button onClick={() => handleDeleteSketch(concept.id, 'technicalDrawing')} className="text-white hover:text-red-400 p-2 bg-black/60 rounded-full" title={t('deleteConcept')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                                </div>
                                            </div>
                                            <button onClick={() => handleOpenPatternModal(concept.id)} disabled={concept.isPatterning || isLoading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm">
                                              {concept.isPatterning ? t('patterning') : t('pattern')}
                                            </button>
                                        </div>
                                    )}
                                    {concept.fashionIllustration && (
                                        <div className="flex flex-col gap-2">
                                            <h3 className="text-lg font-serif text-text-secondary text-center">{t('fashionIllustration')}</h3>
                                            <div className="rounded-lg overflow-hidden group relative flex-grow">
                                                <img src={concept.fashionIllustration} alt="Fashion Illustration" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                   <button onClick={() => setPreviewImageSrc(concept.fashionIllustration!)} className="text-white hover:text-blue-400 p-2 bg-black/60 rounded-full" title={t('previewImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></button>
                                                    <a href={concept.fashionIllustration} download={`fashion-illustration-${concept.id}.png`} className="text-white hover:text-blue-400 p-2 bg-black/60 rounded-full" title={t('downloadImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></a>
                                                    <button onClick={() => handleDeleteSketch(concept.id, 'fashionIllustration')} className="text-white hover:text-red-400 p-2 bg-black/60 rounded-full" title={t('deleteConcept')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                                </div>
                                            </div>
                                            <button onClick={() => handleOpenPatternModal(concept.id)} disabled={concept.isPatterning || isLoading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm">
                                              {concept.isPatterning ? t('patterning') : t('pattern')}
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {conceptsForPatternSection.length > 0 && (
              <div className="bg-background-panel border border-border-subtle rounded-xl p-6 flex flex-col shadow-sm">
                <h2 className="text-2xl font-serif text-text-primary mb-4">{t('patternLayoutTitle')}</h2>
                <div className="flex flex-col gap-8">
                  {conceptsForPatternSection.map((concept) => (
                    <div key={`pattern-group-${concept.id}`} className="p-3 bg-background-soft rounded-xl border border-border-subtle">
                      
                      <Accordion title={t('patternModelAccordion')} defaultOpen={true}>
                          {concept.isPatterning ? (
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                  {Object.values(basePatternLabels).map(label => <LoadingPlaceholder key={label} title={label} />)}
                                  {(['S', 'M', 'L', 'XL', 'XXL']).map(size => <LoadingPlaceholder key={size} title={`Grading Pattern ${size}`} />)}
                              </div>
                          ) : concept.patterns && (
                            <div className="flex flex-col gap-6">
                                <div>
                                    <h4 className="text-xl font-serif text-text-primary mb-2 border-b border-border-subtle pb-1">{t('basePatterns')}</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                                        {(Object.entries(basePatternLabels)).map(([type, label]) => {
                                          const src = concept.patterns?.[type as keyof typeof basePatternLabels];
                                          return src ? (
                                              <div key={type} className="flex flex-col gap-3 bg-background-panel p-3 rounded-lg">
                                                <h5 className="text-lg font-serif text-text-primary text-center">{label}</h5>
                                                <div className="rounded-lg overflow-hidden bg-white flex-grow"><img src={src} alt={label} className="w-full h-full object-contain aspect-square" /></div>
                                                <div className="flex items-center justify-center gap-4 mt-2">
                                                    <button onClick={() => setPreviewImageSrc(src)} className="text-text-secondary hover:text-accent p-2 bg-background-soft hover:bg-border-subtle/60 rounded-full transition-colors" title={t('previewImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></button>
                                                    <a href={src} download={`${type}-${concept.id}.png`} className="text-text-secondary hover:text-green-500 p-2 bg-background-soft hover:bg-border-subtle/60 rounded-full transition-colors" title={t('downloadImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></a>
                                                    <button onClick={() => handleDeletePattern(concept.id, type as keyof typeof basePatternLabels)} className="text-text-secondary hover:text-danger p-2 bg-background-soft hover:bg-border-subtle/60 rounded-full transition-colors" title={t('deleteConcept')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                                </div>
                                              </div>
                                          ) : null;
                                        })}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-xl font-serif text-text-primary mb-2 border-b border-border-subtle pb-1">{t('gradingPatterns')}</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                                        {(Object.entries(concept.patterns.gradingPatterns) as [GarmentSize, string | null][]).map(([size, src]) => src && (
                                            <div key={size} className="flex flex-col gap-3 bg-background-panel p-3 rounded-lg">
                                              <h5 className="text-lg font-serif text-text-primary text-center">Grading Pattern: Size {size}</h5>
                                              <div className="rounded-lg overflow-hidden bg-white flex-grow"><img src={src} alt={`Grading Pattern for Size ${size}`} className="w-full h-full object-contain aspect-square" /></div>
                                              <div className="flex items-center justify-center gap-4 mt-2">
                                                  <button onClick={() => setPreviewImageSrc(src)} className="text-text-secondary hover:text-accent p-2 bg-background-soft hover:bg-border-subtle/60 rounded-full transition-colors" title={t('previewImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></button>
                                                  <a href={src} download={`grading-pattern-${size}-${concept.id}.png`} className="text-text-secondary hover:text-green-500 p-2 bg-background-soft hover:bg-border-subtle/60 rounded-full transition-colors" title={t('downloadImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></a>
                                                  <button onClick={() => handleDeleteGradingPattern(concept.id, size)} className="text-text-secondary hover:text-danger p-2 bg-background-soft hover:bg-border-subtle/60 rounded-full transition-colors" title={t('deleteConcept')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                              </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {concept.fabricEstimates && (
                                    <div>
                                        <h4 className="text-xl font-serif text-text-primary mb-2 border-b border-border-subtle pb-1">{t('fabricUsage')}</h4>
                                        <div className="bg-background-panel p-3 rounded-lg mt-2">
                                            <table className="w-full text-sm text-left">
                                                <thead className="text-xs text-text-secondary uppercase"><tr><th className="px-2 py-1">Size</th><th className="px-2 py-1">Estimated Fabric</th></tr></thead>
                                                <tbody>
                                                    {(Object.entries(concept.fabricEstimates) as [GarmentSize, string | null][]).map(([size, estimate]) => (
                                                        <tr key={size} className="border-t border-border-subtle"><td className="px-2 py-1 font-medium text-text-primary">{size}</td><td className="px-2 py-1 text-text-primary">{estimate || 'N/A'}</td></tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                          )}
                      </Accordion>

                      {concept.patterns && (
                        <div className="mt-4 flex flex-col gap-4">
                           <Accordion title={t('markerLayoutAccordion')}>
                             <div className="flex flex-col gap-4">
                               <p className="text-sm text-text-secondary">
                                {t('markerLayoutDesc')}
                               </p>
                               <div className="flex flex-col gap-4">
                                  <h4 className="text-xl font-serif text-text-primary mb-2 border-b border-border-subtle pb-1">{t('fabricInputs')}</h4>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor={`ml-width-${concept.id}`} className="block text-sm font-semibold text-text-secondary mb-1">{t('fabricWidth')}</label>
                                        <input type="number" id={`ml-width-${concept.id}`} value={concept.markerLayoutInputs.fabricWidth} onChange={(e) => handleMarkerLayoutInputChange(concept.id, 'fabricWidth', e.target.value)} className="w-full bg-background-input border border-border-subtle rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent" step="0.1"/>
                                    </div>
                                     <div>
                                        <label htmlFor={`ml-length-${concept.id}`} className="block text-sm font-semibold text-text-secondary mb-1">{t('fabricLength')}</label>
                                        <input type="number" id={`ml-length-${concept.id}`} value={concept.markerLayoutInputs.fabricLength} onChange={(e) => handleMarkerLayoutInputChange(concept.id, 'fabricLength', e.target.value)} className="w-full bg-background-input border border-border-subtle rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent" step="0.1"/>
                                    </div>
                                  </div>
                                  <button onClick={() => handleGenerateMarkerLayout(concept.id)} disabled={concept.isGeneratingMarkerLayout || isLoading} className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm">
                                      {concept.isGeneratingMarkerLayout ? t('generating') : t('generateLayout')}
                                  </button>
                               </div>

                               {(concept.isGeneratingMarkerLayout || concept.markerLayoutError || concept.markerLayoutResult) && (
                                 <div className="flex flex-col items-center justify-center bg-background-panel/50 p-3 rounded-lg min-h-[200px]">
                                    <h4 className="text-xl font-serif text-text-primary mb-2 w-full text-center">{t('optimizedLayout')}</h4>
                                    {concept.isGeneratingMarkerLayout ? (
                                      <div className="flex flex-col items-center gap-2"><svg className="animate-spin h-6 w-6 text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p className="text-sm text-text-secondary">{t('generating')}</p></div>
                                    ) : concept.markerLayoutError ? (
                                       <div className="bg-danger/10 border border-danger/50 text-danger px-3 py-2 rounded-lg text-sm" role="alert"><strong>{t('errorPrefix')}</strong><span>{concept.markerLayoutError}</span></div>
                                    ) : concept.markerLayoutResult ? (
                                        <div className="rounded-lg overflow-hidden bg-white group relative">
                                          <img src={concept.markerLayoutResult.layoutImage} alt="Fabric Marker Layout" className="w-full h-full object-contain" />
                                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => setPreviewImageSrc(concept.markerLayoutResult!.layoutImage)} className="text-white hover:text-blue-400 p-2 bg-black/60 rounded-full" title={t('previewImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></button>
                                            <a href={concept.markerLayoutResult.layoutImage} download={`marker-layout-${concept.id}.png`} className="text-white hover:text-green-400 p-2 bg-black/60 rounded-full" title={t('downloadImage')}><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg></a>
                                          </div>
                                        </div>
                                    ) : (<p className="text-sm text-text-secondary text-center">Fill in inputs to generate layout.</p>)}
                                 </div>
                               )}
                             </div>
                           </Accordion>

                           <Accordion title={t('consumptionAccordion')}>
                              <div className="flex flex-col gap-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="flex flex-col gap-6">
                                        {consumptionInputGroups.filter(g => !g.titleKey.includes('fabricProductionGoals')).map(group => (
                                          <div key={group.titleKey}>
                                            <h4 className="text-xl font-serif text-text-primary mb-2 border-b border-border-subtle pb-1">{t(group.titleKey)}</h4>
                                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                              {group.fields.map(field => (
                                                <div key={field.id}>
                                                    <label htmlFor={`${field.id}-${concept.id}`} className="block text-sm font-semibold text-text-secondary mb-1">{t(field.labelKey)}</label>
                                                    <div className="relative">
                                                      <input 
                                                        type="number" 
                                                        id={`${field.id}-${concept.id}`} 
                                                        value={concept.consumptionInputs[field.id]} 
                                                        onChange={(e) => handleConsumptionInputChange(concept.id, field.id, e.target.value)} 
                                                        className="w-full bg-background-input border border-border-subtle rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent pr-8" 
                                                        step={field.step}
                                                      />
                                                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-text-tertiary">{field.unit}</span>
                                                    </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-col gap-6">
                                         {consumptionInputGroups.filter(g => g.titleKey.includes('fabricProductionGoals')).map(group => (
                                          <div key={group.titleKey}>
                                            <h4 className="text-xl font-serif text-text-primary mb-2 border-b border-border-subtle pb-1">{t(group.titleKey)}</h4>
                                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                              {group.fields.map(field => (
                                                <div key={field.id}>
                                                    <label htmlFor={`${field.id}-${concept.id}`} className="block text-sm font-semibold text-text-secondary mb-1">{t(field.labelKey)}</label>
                                                    <div className="relative">
                                                      <input 
                                                        type="number" 
                                                        id={`${field.id}-${concept.id}`} 
                                                        value={concept.consumptionInputs[field.id]} 
                                                        onChange={(e) => handleConsumptionInputChange(concept.id, field.id, e.target.value)} 
                                                        className="w-full bg-background-input border border-border-subtle rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent pr-8" 
                                                        step={field.step}
                                                      />
                                                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-text-tertiary">{field.unit}</span>
                                                    </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        ))}
                                    </div>
                                </div>
                                <button onClick={() => handleCalculateConsumption(concept.id)} disabled={concept.isCalculatingConsumption || isLoading} className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-border-subtle disabled:text-text-secondary disabled:cursor-not-allowed text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm">
                                    {concept.isCalculatingConsumption ? t('calculating') : t('calculateConsumption')}
                                </button>
                                 {(concept.isCalculatingConsumption || concept.consumptionError || concept.consumptionResult) && (
                                     <div className="flex flex-col items-center justify-center bg-background-panel/50 p-3 rounded-lg min-h-[150px]">
                                        <h4 className="text-xl font-serif text-text-primary mb-2 w-full text-center">{t('calculationOutput')}</h4>
                                        {concept.isCalculatingConsumption ? (
                                          <div className="flex flex-col items-center gap-2"><svg className="animate-spin h-6 w-6 text-orange-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p className="text-sm text-text-secondary">{t('calculating')}</p></div>
                                        ) : concept.consumptionError ? (
                                           <div className="bg-danger/10 border border-danger/50 text-danger px-3 py-2 rounded-lg text-sm" role="alert"><strong>{t('errorPrefix')}</strong><span>{concept.consumptionError}</span></div>
                                        ) : concept.consumptionResult ? (
                                            <div className="w-full flex flex-col gap-4">
                                                <div className="text-sm bg-background-soft p-3 rounded-lg">
                                                   <h5 className="text-lg font-serif text-text-primary mb-2">{t('achievedProduction')}</h5>
                                                   <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                                                      {Object.entries(concept.consumptionResult.achievedProduction.byGarment).map(([item, qty]) => (
                                                        <div key={item} className="flex justify-between"><strong className="font-semibold text-text-primary capitalize">{item.replace(/_/g, ' ')}:</strong> <span className="text-text-primary">{qty} sản phẩm</span></div>
                                                      ))}
                                                   </div>
                                                   <p className="text-xs text-text-tertiary italic mt-1">{t('byGarmentDesc')}</p>
                                                   <div className="border-t border-border-subtle my-3"></div>
                                                   <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                                                      {(Object.entries(concept.consumptionResult.achievedProduction.bySize) as [GarmentSize, number][]).map(([size, qty]) => (<div key={size} className="flex justify-between"><strong className="font-semibold text-text-primary">Size {size}:</strong> <span className="text-text-primary">{qty} Pcs</span></div>))}
                                                   </div>

                                                   <h5 className="text-lg font-serif text-text-primary mt-4 pt-2 border-t border-border-subtle">{t('fabricSummary')}</h5>
                                                   <p className={`font-bold text-lg mt-1 ${concept.consumptionResult.fabricSummary.toLowerCase().includes('surplus') ? 'text-green-600' : 'text-danger'}`}>
                                                      {concept.consumptionResult.fabricSummary}
                                                   </p>

                                                   {concept.consumptionResult.surplusProductionEstimate && Object.keys(concept.consumptionResult.surplusProductionEstimate).length > 0 && (
                                                      <>
                                                          <h5 className="text-lg font-serif text-text-primary mt-4 pt-2 border-t border-border-subtle">{t('surplusProduction')}</h5>
                                                          <p className="text-xs text-text-secondary mb-2">{t('surplusDesc')}</p>
                                                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                                                              {(Object.entries(concept.consumptionResult.surplusProductionEstimate) as [GarmentSize, number][]).map(([size, qty]) => (
                                                                  <div key={size} className="flex justify-between"><strong className="font-semibold text-text-primary">Size {size}:</strong> <span className="text-text-primary">{qty} Pcs</span></div>
                                                              ))}
                                                          </div>
                                                      </>
                                                  )}
                                                </div>
                                            </div>
                                        ) : null}
                                     </div>
                                 )}
                              </div>
                           </Accordion>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <ImagePreviewModal 
        src={previewImageSrc} 
        onClose={() => setPreviewImageSrc(null)}
        onNext={isConceptPreview && generatedConcepts.length > 1 ? handleNextPreview : undefined}
        onPrev={isConceptPreview && generatedConcepts.length > 1 ? handlePrevPreview : undefined}
        t={t}
      />
      <PatternInputModal
        isOpen={isPatternModalOpen}
        onClose={() => setIsPatternModalOpen(false)}
        onSubmit={handleGeneratePatterns}
        isPatterning={generatedConcepts.find(c => c.id === conceptIdForPatterning)?.isPatterning || false}
        t={t}
      />
    </div>
  );
}

export default App;
