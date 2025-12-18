import { Router, Request, Response } from "express";
import Post from "../models/Post";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// GET /api/posts  (público)
router.get("/", async (_req: Request, res: Response) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    return res.status(200).json(posts);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/posts/:id  (público)
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.status(200).json(post);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/posts  (autenticado)
router.post("/", authMiddleware, async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body || {};
    const userId = req.userId!;

    if (!title || typeof title !== "string" || !content || typeof content !== "string") {
      return res.status(400).json({ message: "Invalid fields" });
    }

    const post = await Post.create({ title, content, authorId: userId });
    return res.status(201).json(post);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/posts/:id  (autenticado, solo autor)
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body || {};
    const userId = req.userId!;

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.authorId.toString() !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (title && typeof title === "string") post.title = title;
    if (content && typeof content === "string") post.content = content;

    await post.save();
    return res.status(200).json(post);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /api/posts/:id  (autenticado, solo autor)
router.delete("/:id", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.authorId.toString() !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await post.deleteOne();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
