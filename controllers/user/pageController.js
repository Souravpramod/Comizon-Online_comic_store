import Product from '../../models/Product.js';
import Category from '../../models/Category.js';
import PageSetting from '../../models/PageSetting.js';
import { IMG, demoManga, demoToys } from '../../utils/constants.js';


function mapProduct(p) {
    const categoryName = p.categoryId?.categoryName || '';
    let badge = null;
    if (p.isPremium)                                      badge = 'PREMIUM';
    else if (p.stockQuantity > 0 && p.stockQuantity <= 5) badge = 'HOT';

    return {
        _id:      p._id.toString(),
        name:     p.productName,
        image:    p.imageUrl || '',
        category: categoryName,
        price:    p.price,
        badge,
        rating:   p.reviewStat?.averageRating || 0,
        reviews:  p.reviewStat?.totalReviews  || 0,
    };
}

export const getHome = async (req, res) => {
    const { page = 1, category = 'all', sort = 'featured', search = '', minPrice = 0, maxPrice = 1000 } = req.query;
    const limit = 9;
    const currentPage = Number(page) || 1;

    try {

        const setting = await PageSetting.findOne({ page: 'home' }).populate('categories').lean();

        const dbCategories = (setting?.categories || []).filter(c => c.isActive);
        const catIds = dbCategories.map(c => c._id);

        const query = {
            categoryId: { $in: catIds },
            isActive: { $ne: false },
            outOfstock: false,
            price: {
                $gte: Number(minPrice),
                $lte: Number(maxPrice)
            }
        };


        if (category !== 'all') {
            query.categoryId = category;
        }


        if (search.trim()) {
            const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { productName: { $regex: safe, $options: 'i' } },
                { author:      { $regex: safe, $options: 'i' } },
                { publisher:   { $regex: safe, $options: 'i' } },
            ];
        }


        const sortOption =
            sort === 'az'   ? { productName: 1 }  :
            sort === 'za'   ? { productName: -1 } :
            sort === 'low'  ? { price: 1 }         :
            sort === 'high' ? { price: -1 }        :
                              { isPremium: -1, createdAt: -1 };

        const totalProducts = await Product.countDocuments(query);
        const totalPages    = Math.ceil(totalProducts / limit) || 1;

        const dbProducts = await Product.find(query)
            .populate('categoryId', 'categoryName')
            .sort(sortOption)
            .skip((currentPage - 1) * limit)
            .limit(limit)
            .lean();

        const products = dbProducts.map(mapProduct);

        res.render('user/home', {
            title: 'Home',
            products,
            totalProducts,
            totalPages,
            currentPage,
            activeCategory: category,
            sort,
            search,
            dbCategories,
            heroImage: IMG.heroHome,
            minPrice,
            maxPrice
        });

    } catch (err) {
        console.error('getHome error:', err.message);
        res.render('user/home', {
            title: 'Home',
            products: [],
            totalProducts: 0,
            totalPages: 1,
            currentPage: 1,
            activeCategory: category,
            sort,
            search,
            dbCategories: [],
            heroImage: IMG.heroHome,
        });
    }
};

export const getAmerican = async (req, res) => {
    const { page = 1, category = 'all', sort = 'featured', search = '', minPrice = 0, maxPrice = 1000 } = req.query;
    const limit = 9;
    const currentPage = Number(page) || 1;

    try {

        const setting = await PageSetting.findOne({ page: 'american' }).populate('categories').lean();

        const americanCats = (setting?.categories || []).filter(c => c.isActive);

        const catIds = americanCats.map(c => c._id);

        const query = {
            categoryId: { $in: catIds },
            isActive: { $ne: false },
            outOfstock: false,
            price: {
                $gte: Number(minPrice),
                $lte: Number(maxPrice)
            }
        };


        if (category !== 'all') {
            const match = americanCats.find(c => c._id.toString() === category);
            if (match) query.categoryId = match._id;
        }


        if (search.trim()) {
            const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { productName: { $regex: safe, $options: 'i' } },
                { author:      { $regex: safe, $options: 'i' } },
                { publisher:   { $regex: safe, $options: 'i' } },
            ];
        }

        const sortOption =
            sort === 'az'   ? { productName: 1 }  :
            sort === 'za'   ? { productName: -1 } :
            sort === 'low'  ? { price: 1 }         :
            sort === 'high' ? { price: -1 }        :
                              { isPremium: -1, createdAt: -1 };

        const totalProducts = await Product.countDocuments(query);
        const totalPages    = Math.ceil(totalProducts / limit) || 1;

        const dbProducts = await Product.find(query)
            .populate('categoryId', 'categoryName')
            .sort(sortOption)
            .skip((currentPage - 1) * limit)
            .limit(limit)
            .lean();

        const products = dbProducts.map(mapProduct);

        res.render('user/american', {
            title: 'American Comics',
            products,
            totalProducts,
            totalPages,
            currentPage,
            activeCategory: category,
            sort,
            search,
            dbCategories: americanCats,
            heroImage: IMG.heroAmerican,
            displayProducts: products,
            minPrice,
            maxPrice
        });

    } catch (err) {
        console.error('getAmerican error:', err.message);
        res.render('user/american', {
            title: 'American Comics',
            products: [],
            totalProducts: 0,
            totalPages: 1,
            currentPage: 1,
            activeCategory: category,
            sort,
            search,
            dbCategories: [],
            heroImage: IMG.heroAmerican,
            displayProducts: [],
        });
    }
};

export const getManga = async (req, res) => {

    const { page = 1, category = 'all', sort = 'featured', search = '', minPrice = 0, maxPrice = 1000 } = req.query;
    const limit = 9;
    const currentPage = Number(page) || 1;

    try {

        const setting = await PageSetting.findOne({ page: 'manga' }).populate('categories').lean();
        const mangaCats = (setting?.categories || []).filter(c => c.isActive);

        const catIds = mangaCats.map(c => c._id);

        const query = {
            categoryId: { $in: catIds },
            isActive: { $ne: false },
            outOfstock: false,
            price: {
                $gte: Number(minPrice),
                $lte: Number(maxPrice)
            }
        };

        if (category !== 'all') {
            const match = mangaCats.find(c => c._id.toString() === category);
            if (match) query.categoryId = match._id;
        }

        const totalProducts = await Product.countDocuments(query);
        const totalPages = Math.ceil(totalProducts / limit) || 1;

        const dbProducts = await Product.find(query)
            .populate('categoryId', 'categoryName')
            .skip((currentPage - 1) * limit)
            .limit(limit)
            .lean();

        const products = dbProducts.map(mapProduct);

        res.render('user/manga', {
            title: 'Manga',
            products,
            totalProducts,
            totalPages,
            currentPage,
            activeCategory: category,
            sort,
            search,
            dbCategories: mangaCats,
            heroImage: IMG.heroManga,
            displayProducts: products,
            minPrice,
            maxPrice
        });

    } catch (err) {

        console.error('getManga error:', err.message);

        res.render('user/manga', {
            title: 'Manga',
            products: [],
            totalProducts: 0,
            totalPages: 1,
            currentPage: 1,
            activeCategory: category,
            sort,
            search,
            dbCategories: [],
            heroImage: IMG.heroManga,
            displayProducts: [],
        });

    }

};
export const getToys = async (req, res) => {

    const { page = 1, category = 'all', sort = 'featured', search = '', minPrice = 0, maxPrice = 1000 } = req.query;
    const limit = 9;
    const currentPage = Number(page) || 1;

    try {

        const setting = await PageSetting.findOne({ page: 'toys' }).populate('categories').lean();
        const toyCats = (setting?.categories || []).filter(c => c.isActive);

        const catIds = toyCats.map(c => c._id);

        const query = {
            categoryId: { $in: catIds },
            isActive: { $ne: false },
            outOfstock: false,
            price: {
                $gte: Number(minPrice),
                $lte: Number(maxPrice)
            }
        };

        const totalProducts = await Product.countDocuments(query);
        const totalPages = Math.ceil(totalProducts / limit) || 1;

        const dbProducts = await Product.find(query)
            .populate('categoryId', 'categoryName')
            .skip((currentPage - 1) * limit)
            .limit(limit)
            .lean();

        const products = dbProducts.map(mapProduct);

        res.render('user/toys', {
            title: 'Toys',
            products,
            totalProducts,
            totalPages,
            currentPage,
            activeCategory: category,
            sort,
            search,
            dbCategories: toyCats,
            heroImage: IMG.heroToys,
            displayProducts: products,
            minPrice,
            maxPrice
        });

    } catch (err) {

        console.error('getToys error:', err.message);

        res.render('user/toys', {
            title: 'Toys',
            products: [],
            totalProducts: 0,
            totalPages: 1,
            currentPage: 1,
            activeCategory: category,
            sort,
            search,
            dbCategories: [],
            heroImage: IMG.heroToys,
            displayProducts: [],
        });

    }

};


export const getPremium = async (req, res) => {

    const { page = 1, category = 'all', sort = 'featured', search = '', minPrice = 0, maxPrice = 500 } = req.query;

    const limit = 9;
    const currentPage = Number(page) || 1;

    try {

        const user = req.session.user;


        if (!user) {
            return res.render('user/premiumLanding', { title: 'Premium' });
        }

        if (!user.isPremium) {
            return res.render('user/premiumLanding', { title: 'Premium' });
        }


        const setting = await PageSetting.findOne({ page: 'premium' }).populate('categories').lean();
        const premiumCats = (setting?.categories || []).filter(c => c.isActive);
        const catIds = premiumCats.map(c => c._id);

        const query = {
            categoryId: { $in: catIds },
            isActive: { $ne: false },
            outOfstock: false,
            price: {
                $gte: Number(minPrice),
                $lte: Number(maxPrice)
            }
        };

      
        if (category !== 'all') {
            const match = premiumCats.find(c => c._id.toString() === category);
            if (match) query.categoryId = match._id;
        }


        if (search.trim()) {
            const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { productName: { $regex: safe, $options: 'i' } },
                { author:      { $regex: safe, $options: 'i' } },
                { publisher:   { $regex: safe, $options: 'i' } },
            ];
        }

        const sortOption =
            sort === 'az'   ? { productName: 1 }  :
            sort === 'za'   ? { productName: -1 } :
            sort === 'low'  ? { price: 1 }         :
            sort === 'high' ? { price: -1 }        :
            { createdAt: -1 };

        const totalProducts = await Product.countDocuments(query);
        const totalPages    = Math.ceil(totalProducts / limit) || 1;

        const dbProducts = await Product.find(query)
            .populate('categoryId', 'categoryName')
            .sort(sortOption)
            .skip((currentPage - 1) * limit)
            .limit(limit)
            .lean();

        const products = dbProducts.map(mapProduct);

        res.render('user/premiumPortal', {
            title: 'Premium Portal',
            products,
            totalProducts,
            totalPages,
            currentPage,
            activeCategory: category,
            sort,
            search,
            dbCategories: premiumCats,
            minPrice,
            maxPrice
        });

    } catch (err) {

        console.error('getPremium error:', err.message);

        res.render('user/premiumLanding');
    }
};