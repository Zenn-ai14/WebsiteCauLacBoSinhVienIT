import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function PostCard({ post, showCategory = true, showAuthor = true }) {
  const formatDate = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { 
        addSuffix: true, 
        locale: vi 
      });
    } catch {
      return 'Vừa xong';
    }
  };

  const truncateText = (text, maxLength = 120) => {
    if (!text) return '';
    return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
  };

  const getReadingTime = (content) => {
    if (!content) return 1;
    const wordsPerMinute = 200;
    const wordCount = content.split(' ').length;
    return Math.ceil(wordCount / wordsPerMinute);
  };

  const getTags = () => {
    if (!post.tags) return [];
    if (Array.isArray(post.tags)) return post.tags;
    if (typeof post.tags === 'string') {
      return post.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
    }
    return [];
  };

  const tagColors = [
    'bg-blue-50 text-blue-700 border-blue-200',
    'bg-green-50 text-green-700 border-green-200',
    'bg-purple-50 text-purple-700 border-purple-200',
    'bg-pink-50 text-pink-700 border-pink-200',
    'bg-yellow-50 text-yellow-700 border-yellow-200'
  ];

  return (
    <article className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group border-0 h-full flex flex-col">
      {/* Featured Image */}
      <div className="relative overflow-hidden aspect-[4/3] flex-shrink-0">
        {post.featuredImage ? (
          <img
            src={post.featuredImage}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x225/e2e8f0/64748b?text=No+Image';
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-white">Bài viết mới</span>
            </div>
          </div>
        )}

        {/* Category Badge */}
        {showCategory && post.category && (
          <div className="absolute top-3 left-3">
            <Link
              to={`/posts?category=${post.category.slug}`}
              className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-lg backdrop-blur-sm border border-white/30 transition-all hover:scale-105"
              style={{ backgroundColor: post.category.color || '#3b82f6' }}
            >
              <span className="mr-1.5">📁</span>
              {post.category.name}
            </Link>
          </div>
        )}

        {/* Reading time */}
        <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1.5">
          <span className="text-xs text-white font-semibold flex items-center">
            <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {getReadingTime(post.content)} phút
          </span>
        </div>
      </div>

      {/* Content - sử dụng flex-1 để chiếm hết space còn lại */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Title - cố định chiều cao */}
        <h3 className="font-bold text-lg text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug h-12">
          <Link to={`/posts/${post.slug}`} className="hover:underline">
            {post.title}
          </Link>
        </h3>

        {/* Excerpt - cố định chiều cao */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed h-10">
          {truncateText(post.excerpt || "Khám phá nội dung thú vị trong bài viết này...", 100)}
        </p>

        {/* Tags - cố định chiều cao */}
        <div className="mb-4 h-6">
          {getTags().length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {getTags().slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    tagColors[index % tagColors.length]
                  }`}
                >
                  #{tag}
                </span>
              ))}
              {getTags().length > 3 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 border border-gray-200">
                  +{getTags().length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer - luôn ở bottom */}
        <div className="mt-auto">
          {/* Author và meta info */}
          <div className="flex items-center justify-between pt-3">
            <div className="flex items-center space-x-3">
              {/* Author */}
              {showAuthor && post.author && (
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {post.author.user?.name?.charAt(0)?.toUpperCase() || 'T'}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-700 text-sm">{post.author.user?.name || 'Trường Mai'}</span>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <time dateTime={post.publishedAt}>
                        {formatDate(post.publishedAt || post.createdAt)}
                      </time>
                      <div className="flex items-center space-x-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>{post.views || 322}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Read more button */}
            <Link 
              to={`/posts/${post.slug}`}
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-all transform hover:scale-105 shadow-sm hover:shadow-md"
            >
              <span>Đọc thêm</span>
              <svg className="w-4 h-4 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
