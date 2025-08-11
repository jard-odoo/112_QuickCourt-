import React, { useState, useEffect } from "react";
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
    location: "",             // only location, no city/state/address
    sports_supported: [],
    price_per_hour: "",
    amenities: []
  });
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);

  useEffect(() => {
    console.log("Form state updated:", formData);
  }, [formData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSportsChange = (sport) => {
    setFormData(prev => {
      const newSports = prev.sports_supported.includes(sport)
        ? prev.sports_supported.filter(s => s !== sport)
        : [...prev.sports_supported, sport];
      return {
        ...prev,
        sports_supported: newSports
      };
    });
  };

  const handleAmenitiesChange = (amenity) => {
    setFormData(prev => {
      const newAmenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity];
      return {
        ...prev,
        amenities: newAmenities
      };
    });
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);

    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        toast.error(`${file.name} is not a valid image type. Only JPG, PNG, and WebP are allowed.`);
        return false;
      }
      return true;
    });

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

    // Validations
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
    if (!formData.sports_supported || formData.sports_supported.length === 0) {
      toast.error("Please select at least one sport");
      return;
    }
    if (!formData.price_per_hour || parseFloat(formData.price_per_hour) <= 0) {
      toast.error("Valid price per hour is required");
      return;
    }
    if (photos.length === 0) {
      toast.error("Please upload at least one photo");
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();

      Object.keys(formData).forEach(key => {
        if (key === 'sports_supported' || key === 'amenities') {
          if (Array.isArray(formData[key]) && formData[key].length > 0) {
            formData[key].forEach(item => {
              if (item && item.trim()) {
                formDataToSend.append(key, item.trim());
              }
            });
          }
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      photos.forEach(photo => {
        formDataToSend.append('photos', photo);
      });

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
      <FormDebug formData={formData} photos={photos} />
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-6 text-center">Post a New Venue</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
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
                    theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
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
                    theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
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
                  theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="Enter location (e.g., City or Area)"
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
                  theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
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
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {sportsOptions.map(sport => {
                    const isSelected = formData.sports_supported.includes(sport);
                    return (
                      <label 
                        key={sport} 
                        className={`flex items-center space-x-2 p-2 rounded transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-blue-50 border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800' 
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSportsChange(sport)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className={`text-sm capitalize ${isSelected ? 'font-medium text-blue-700 dark:text-blue-300' : ''}`}>
                          {sport}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {formData.sports_supported.length === 0 && (
                  <p className="text-sm text-red-500 mt-2">Please select at least one sport</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-3">
                  Amenities (Optional)
                  <span className="text-xs text-gray-500 ml-2">
                    ({formData.amenities.length} selected)
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {amenitiesOptions.map(amenity => {
                    const isSelected = formData.amenities.includes(amenity);
                    return (
                      <label 
                        key={amenity} 
                        className={`flex items-center space-x-2 p-2 rounded transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800' 
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleAmenitiesChange(amenity)}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className={`text-sm capitalize ${isSelected ? 'font-medium text-green-700 dark:text-green-300' : ''}`}>
                          {amenity.replace('_', ' ')}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Photos */}
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <h2 className="text-2xl font-semibold mb-4">Photos *</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Upload Photos</label>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Maximum 10 photos. Supported formats: JPG, PNG, WebP. Max size: 10MB each.
              </p>
            </div>

            {photoPreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photoPreviews.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo.preview}
                      alt={`Preview ${index + 1}`}
                      className="rounded-lg object-cover w-full h-32"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 transition"
                      aria-label="Remove photo"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="text-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-block px-6 py-3 rounded-lg text-white font-semibold transition ${
                isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isSubmitting ? "Submitting..." : "Post Venue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
