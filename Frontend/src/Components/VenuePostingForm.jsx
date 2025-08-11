import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "../axios";
import { useTheme } from "../context/ThemeContext";
import FormDebug from "./FormDebug";

const sportsOptions = [
  "basketball",
  "tennis",
  "badminton",
  "volleyball",
  "soccer",
  "cricket",
  "baseball",
  "football",
  "rugby",
  "hockey",
  "other"
];

const amenitiesOptions = [
  "parking",
  "shower",
  "changing_room",
  "equipment_rental",
  "coaching",
  "cafe",
  "wifi",
  "locker_room",
  "first_aid",
  "water_dispenser"
];

export default function VenuePostingForm() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    location: "",
    sports_supported: [],
    price_per_hour: "",
    amenities: []
  });
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSportsChange = (sport) => {
    console.log("Sports change triggered for:", sport);
    setFormData(prev => {
      const newSports = prev.sports_supported.includes(sport)
        ? prev.sports_supported.filter(s => s !== sport)
        : [...prev.sports_supported, sport];
      console.log("New sports array:", newSports);
      return {
        ...prev,
        sports_supported: newSports
      };
    });
  };

  const handleAmenitiesChange = (amenity) => {
    console.log("Amenities change triggered for:", amenity);
    setFormData(prev => {
      const newAmenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity];
      console.log("New amenities array:", newAmenities);
      return {
        ...prev,
        amenities: newAmenities
      };
    });
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file types
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        toast.error(`${file.name} is not a valid image type. Only JPG, PNG, and WebP are allowed.`);
        return false;
      }
      return true;
    });

    // Validate file size (10MB limit)
    const sizeValidFiles = validFiles.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Maximum size is 10MB.`);
        return false;
      }
      return true;
    });

    if (sizeValidFiles.length + photos.length > 10) {
      toast.error("Maximum 10 photos allowed");
      return;
    }

    setPhotos(prev => [...prev, ...sizeValidFiles]);

    // Create previews
    sizeValidFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreviews(prev => [...prev, { file, preview: e.target.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error("Venue name is required");
      return;
    }
    if (!formData.description.trim()) {
      toast.error("Description is required");
      return;
    }
    if (!formData.location.trim()) {
      toast.error("Location is required");
      return;
    }
    console.log("Sports selected:", formData.sports_supported);
    
    // Enhanced sports validation
    if (!formData.sports_supported || formData.sports_supported.length === 0) {
      toast.error("Please select at least one sport");
      return;
    }
    
    // Validate that selected sports are not empty strings
    const validSports = formData.sports_supported.filter(sport => sport && sport.trim());
    if (validSports.length === 0) {
      toast.error("Please select at least one valid sport");
      return;
    }
    if (!formData.price_per_hour || parseFloat(formData.price_per_hour) <= 0) {
      toast.error("Valid price per hour is required");
      return;
    }
    // Photos are now optional for testing
    if (photos.length === 0) {
      console.log("No photos selected, will use placeholder");
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      // Add text fields
      Object.keys(formData).forEach(key => {
        if (key === 'sports_supported' || key === 'amenities') {
          // Send arrays as individual values for proper parsing
          formData[key].forEach(item => {
            formDataToSend.append(key, item);
          });
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Debug: Log what's being sent
      console.log("Form data being sent:", formData);
      console.log("FormData contents:");
      for (let [key, value] of formDataToSend.entries()) {
        console.log(key + ': ' + value);
      }

      // Add photos if any
      if (photos.length > 0) {
        photos.forEach(photo => {
          formDataToSend.append('photos', photo);
        });
      }

      const response = await axios.post('/api/v1/venue', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success("Venue posted successfully!");
      navigate('/home');
    } catch (error) {
      console.error('Error posting venue:', error);
      const errorMessage = error.response?.data?.message || "Failed to post venue";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Debug Component */}
      <FormDebug formData={formData} photos={photos} />
      
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Post a New Venue</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Share your sports facility with the community
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <h2 className="text-2xl font-semibold mb-4">Basic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Venue Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark' 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="Enter venue name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Price per Hour (₹) *</label>
                <input
                  type="number"
                  name="price_per_hour"
                  value={formData.price_per_hour}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    theme === 'dark' 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="Enter venue location (e.g., City, State)"
                required
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="Describe your venue, facilities, and what makes it special..."
                required
              />
            </div>
          </div>

          {/* Sports & Amenities */}
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <h2 className="text-2xl font-semibold mb-4">Sports & Amenities</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-3">
                  Sports Supported * 
                  <span className="text-xs text-gray-500 ml-2">
                    ({formData.sports_supported.length} selected)
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {sportsOptions.map(sport => (
                    <label key={sport} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.sports_supported.includes(sport)}
                        onChange={() => handleSportsChange(sport)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm capitalize">{sport}</span>
                    </label>
                  ))}
                </div>
                {formData.sports_supported.length === 0 && (
                  <p className="text-sm text-red-500 mt-2">Please select at least one sport</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-3">Amenities (Optional)</label>
                <div className="grid grid-cols-2 gap-2">
                  {amenitiesOptions.map(amenity => (
                    <label key={amenity} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => handleAmenitiesChange(amenity)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm capitalize">{amenity.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Photos */}
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <h2 className="text-2xl font-semibold mb-4">Photos (Optional)</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Upload Photos</label>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
              <p className="text-sm text-gray-500 mt-1">
                Maximum 10 photos. Supported formats: JPG, PNG, WebP. Max size: 10MB each. Photos are optional.
              </p>
            </div>

            {photoPreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photoPreviews.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo.preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-8 py-3 rounded-lg font-semibold text-lg transition-colors ${
                isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isSubmitting ? 'Posting Venue...' : 'Post Venue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
