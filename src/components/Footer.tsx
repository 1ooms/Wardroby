export default function Footer() {
  return (
    <footer className="border-t-2 border-wardrobe-muted/20 bg-wardrobe-bg mt-auto">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center flex-col sm:flex-row space-y-4 sm:space-y-0">
          <div className="text-wardrobe-secondary text-sm font-medium">
            © {new Date().getFullYear()} Wardroby. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <a href="#" className="text-sm text-wardrobe-secondary hover:text-wardrobe-primary transition-colors font-medium">
              Privacy
            </a>
            <a href="#" className="text-sm text-wardrobe-secondary hover:text-wardrobe-primary transition-colors font-medium">
              Terms
            </a>
            <a href="#" className="text-sm text-wardrobe-secondary hover:text-wardrobe-primary transition-colors font-medium">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
