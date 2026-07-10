import { Injectable, NotFoundException } from '@nestjs/common';
import { Post } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { slugify } from '../common/utils/slugify';
import seed from '../data/posts.seed.json';

@Injectable()
export class BlogService {
  private posts: Post[] = (seed as Post[]).map((p) => ({ ...p }));
  private nextId = this.posts.reduce((max, p) => Math.max(max, p.id), 0) + 1;

  findAll(category?: string) {
    let items = [...this.posts];
    if (category) {
      items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    return items;
  }

  findOne(id: number): Post {
    const post = this.posts.find((p) => p.id === id);
    if (!post) throw new NotFoundException(`Post #${id} not found`);
    return post;
  }

  findBySlug(slug: string): Post {
    const post = this.posts.find((p) => p.slug === slug);
    if (!post) throw new NotFoundException(`Post "${slug}" not found`);
    return post;
  }

  create(dto: CreatePostDto): Post {
    const post: Post = {
      id: this.nextId++,
      slug: dto.slug?.trim() || slugify(dto.title),
      image: dto.image ?? '',
      bannerImg: dto.bannerImg ?? dto.image ?? '',
      category: dto.category,
      title: dto.title,
      author: dto.author ?? 'Admin',
      publishedDate:
        dto.publishedDate ??
        new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }),
      descripTion: dto.descripTion ?? '',
    };
    this.posts.push(post);
    return post;
  }

  update(id: number, dto: UpdatePostDto): Post {
    const post = this.findOne(id);
    Object.assign(post, dto);
    if (dto.title && !dto.slug) {
      post.slug = slugify(dto.title);
    }
    return post;
  }

  remove(id: number): { deleted: true; id: number } {
    const index = this.posts.findIndex((p) => p.id === id);
    if (index === -1) throw new NotFoundException(`Post #${id} not found`);
    this.posts.splice(index, 1);
    return { deleted: true, id };
  }
}
