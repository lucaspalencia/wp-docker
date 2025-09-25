const gulp = require("gulp");
const sass = require("gulp-sass")(require("sass"));
const postcss = require("gulp-postcss");
const autoprefixer = require("autoprefixer");
const cssnano = require("cssnano");
const sourcemaps = require("gulp-sourcemaps");
const uglify = require("gulp-uglify");
const concat = require("gulp-concat");
const browserSync = require("browser-sync").create();

// Paths
const paths = {
  scss: {
    src: "scss/**/*.scss",
    dest: "./",
  },
  js: {
    src: "js/main.js",
    dest: "js/",
  },
  php: "./**/*.php",
};

// SCSS compilation task
function compileSCSS() {
  return gulp
    .src(paths.scss.src)
    .pipe(sourcemaps.init())
    .pipe(
      sass({
        outputStyle: "expanded",
        includePaths: ["node_modules"],
      }).on("error", sass.logError),
    )
    .pipe(postcss([autoprefixer(), cssnano()]))
    .pipe(sourcemaps.write("./maps"))
    .pipe(gulp.dest(paths.scss.dest))
    .pipe(browserSync.stream());
}

// JavaScript processing task
function processJS() {
  return gulp
    .src(paths.js.src)
    .pipe(sourcemaps.init())
    .pipe(concat("main.min.js"))
    .pipe(uglify())
    .pipe(sourcemaps.write("../maps"))
    .pipe(gulp.dest(paths.js.dest))
    .pipe(browserSync.stream());
}

// Browser-sync initialization
function initBrowserSync(done) {
  browserSync.init({
    proxy: "localhost:8080", // Your WordPress Docker container
    port: 3000,
    open: true,
    notify: false,
    files: ["./**/*.php", "./style.css", "./js/**/*.js"],
    // Inject CSS changes without full page reload
    injectChanges: true,
    // Watch for file changes
    watchEvents: ["change", "add", "unlink", "addDir", "unlinkDir"],
  });
  done();
}

// Reload browser
function reload(done) {
  browserSync.reload();
  done();
}

// Watch files for changes
function watchFiles() {
  gulp.watch(paths.scss.src, compileSCSS);
  gulp.watch(paths.js.src, gulp.series(processJS, reload));
  gulp.watch(paths.php, reload);
}

// Define complex tasks
const build = gulp.series(compileSCSS, processJS);
const dev = gulp.series(build, initBrowserSync, watchFiles);

// Export tasks
exports.scss = compileSCSS;
exports.js = processJS;
exports.build = build;
exports.watch = watchFiles;
exports.dev = dev;
exports.default = dev;
