import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { auctionAPI, categoryAPI } from '../services/api'
import { useForm } from 'react-hook-form'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Calendar, DollarSign, Tag } from 'lucide-react'
import toast from 'react-hot-toast'

interface CreateAuctionForm {
  title: string
  description: string
  startingPrice: number
  reservePrice?: number
  startTime: string
  endTime: string
  categoryId: string
}

export const CreateAuction: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [images, setImages] = useState<string[]>([])

  const { data: categoriesData } = useQuery(
    'categories',
    () => categoryAPI.getCategories().then(res => res.data)
  )

  const createAuctionMutation = useMutation(
    (data: CreateAuctionForm) => auctionAPI.createAuction(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('auctions')
        toast.success('Auction created successfully!')
        navigate('/my-auctions')
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Failed to create auction')
      }
    }
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<CreateAuctionForm>()

  const startTime = watch('startTime')
  const endTime = watch('endTime')

  const onDrop = (acceptedFiles: File[]) => {
    // In a real app, you would upload these to a file storage service
    // For now, we'll just create object URLs
    const newImages = acceptedFiles.map(file => URL.createObjectURL(file))
    setImages(prev => [...prev, ...newImages].slice(0, 5)) // Max 5 images
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxFiles: 5
  })

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const onSubmit = (data: CreateAuctionForm) => {
    const auctionData = {
      ...data,
      images
    }
    createAuctionMutation.mutate(auctionData)
  }

  const now = new Date()
  const minStartTime = now.toISOString().slice(0, 16)
  const minEndTime = startTime ? new Date(new Date(startTime).getTime() + 60 * 60 * 1000).toISOString().slice(0, 16) : minStartTime

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Auction</h1>
        <p className="mt-2 text-gray-600">
          Fill in the details below to create your auction listing.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Information */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900">Basic Information</h2>
          </div>
          <div className="card-body space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Auction Title *
              </label>
              <input
                {...register('title', {
                  required: 'Title is required',
                  minLength: { value: 5, message: 'Title must be at least 5 characters' },
                  maxLength: { value: 200, message: 'Title must be less than 200 characters' }
                })}
                type="text"
                className="input"
                placeholder="Enter a descriptive title for your auction"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                {...register('description', {
                  required: 'Description is required',
                  minLength: { value: 20, message: 'Description must be at least 20 characters' },
                  maxLength: { value: 2000, message: 'Description must be less than 2000 characters' }
                })}
                rows={6}
                className="input"
                placeholder="Provide a detailed description of the item, including its condition, history, and any relevant details..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                {...register('categoryId', { required: 'Category is required' })}
                className="input"
              >
                <option value="">Select a category</option>
                {categoriesData?.categories?.map((category: any) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900">Images</h2>
            <p className="text-sm text-gray-500">Upload up to 5 images of your item</p>
          </div>
          <div className="card-body">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg text-gray-600 mb-2">
                {isDragActive ? 'Drop images here' : 'Drag & drop images here'}
              </p>
              <p className="text-sm text-gray-500">
                or click to select files (PNG, JPG, GIF, WebP)
              </p>
            </div>

            {images.length > 0 && (
              <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900">Pricing</h2>
          </div>
          <div className="card-body space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="startingPrice" className="block text-sm font-medium text-gray-700 mb-2">
                  Starting Price *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...register('startingPrice', {
                      required: 'Starting price is required',
                      min: { value: 0.01, message: 'Starting price must be greater than 0' }
                    })}
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input pl-10"
                    placeholder="0.00"
                  />
                </div>
                {errors.startingPrice && (
                  <p className="mt-1 text-sm text-red-600">{errors.startingPrice.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reservePrice" className="block text-sm font-medium text-gray-700 mb-2">
                  Reserve Price (Optional)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...register('reservePrice', {
                      min: { value: 0.01, message: 'Reserve price must be greater than 0' }
                    })}
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input pl-10"
                    placeholder="0.00"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Minimum price you're willing to accept
                </p>
                {errors.reservePrice && (
                  <p className="mt-1 text-sm text-red-600">{errors.reservePrice.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Timing */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900">Auction Timing</h2>
          </div>
          <div className="card-body space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...register('startTime', {
                      required: 'Start time is required',
                      validate: (value) => {
                        const start = new Date(value)
                        const now = new Date()
                        return start > now || 'Start time must be in the future'
                      }
                    })}
                    type="datetime-local"
                    min={minStartTime}
                    className="input pl-10"
                  />
                </div>
                {errors.startTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">
                  End Time *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...register('endTime', {
                      required: 'End time is required',
                      validate: (value) => {
                        if (!startTime) return true
                        const start = new Date(startTime)
                        const end = new Date(value)
                        return end > start || 'End time must be after start time'
                      }
                    })}
                    type="datetime-local"
                    min={minEndTime}
                    className="input pl-10"
                  />
                </div>
                {errors.endTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/my-auctions')}
            className="btn-outline"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createAuctionMutation.isLoading}
            className="btn-primary px-8"
          >
            {createAuctionMutation.isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Create Auction'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}