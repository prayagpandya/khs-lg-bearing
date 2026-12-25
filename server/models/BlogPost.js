import mongoose from 'mongoose';

const BlogPostSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    author: { type: String, default: 'KHS-LG', trim: true },
    readTime: { type: String, default: '5 min read', trim: true },
    excerpt: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    image: { type: String, default: '', trim: true },
    content: { type: [mongoose.Schema.Types.Mixed], default: [] },
    isPublished: { type: Boolean, default: true, index: true }
  },
  {
    timestamps: true,
    collection: 'blogs'
  }
);

export const BlogPost =
  mongoose.models.BlogPost || mongoose.model('BlogPost', BlogPostSchema);
