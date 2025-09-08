from django.urls import path
from . import views

urlpatterns = [
    path('posts/', views.PostListCreateView.as_view(), name='post-list'),
    path('posts/<slug:slug>/', views.PostRetrieveUpdateDestroyView.as_view(), name='post-detail'),
    path('posts/<slug:slug>/comments/', views.PostCommentsView.as_view(), name='post-comments'),
    path('my-posts/', views.UserPostsView.as_view(), name='user-posts'),
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('tags/', views.TagListView.as_view(), name='tag-list'),
    path('comments/', views.CommentCreateView.as_view(), name='comment-create'),
    path('auth/register/', views.register_view, name='register'),
    path('profile/', views.user_profile_view, name='user-profile'),
]