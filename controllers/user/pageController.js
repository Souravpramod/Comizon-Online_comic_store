import { IMG, demoHome, demoAmerican, demoManga, demoToys } from '../../utils/constants.js';

export const getHome = (req, res) => {
    const { page = 1, category = 'all', sort = 'featured' } = req.query;
    const limit = 9;
    const totalProducts = demoHome.length;
    const totalPages = Math.ceil(totalProducts / limit);
    const paged = demoHome.slice((page - 1) * limit, page * limit);
    res.render('user/home', {
        title: 'Home', products: paged, totalProducts, totalPages,
        currentPage: Number(page), activeCategory: category, sort,
        heroImage: IMG.heroHome,
    });
};

export const getAmerican = (req, res) => {
    const { page = 1, category = 'all', sort = 'featured' } = req.query;
    const limit = 9;
    const totalProducts = demoAmerican.length;
    const totalPages = Math.ceil(totalProducts / limit);
    const paged = demoAmerican.slice((page - 1) * limit, page * limit);
    res.render('user/american', {
        title: 'American Comics', products: paged, totalProducts, totalPages,
        currentPage: Number(page), activeCategory: category, sort,
        heroImage: IMG.heroAmerican, displayProducts: paged,
    });
};

export const getManga = (req, res) => {
    const { page = 1, category = 'all', sort = 'featured' } = req.query;
    const limit = 9;
    const totalProducts = demoManga.length;
    const totalPages = Math.ceil(totalProducts / limit);
    const paged = demoManga.slice((page - 1) * limit, page * limit);
    res.render('user/manga', {
        title: 'Manga', products: paged, totalProducts, totalPages,
        currentPage: Number(page), activeCategory: category, sort,
        heroImage: IMG.heroManga, displayProducts: paged,
    });
};

export const getToys = (req, res) => {
    const { page = 1, category = 'all', sort = 'featured' } = req.query;
    const limit = 9;
    const totalProducts = demoToys.length;
    const totalPages = Math.ceil(totalProducts / limit);
    const paged = demoToys.slice((page - 1) * limit, page * limit);
    res.render('user/toys', {
        title: 'Toys & Figures', products: paged, totalProducts, totalPages,
        currentPage: Number(page), activeCategory: category, sort,
        heroImage: IMG.heroToys, displayProducts: paged,
    });
};
