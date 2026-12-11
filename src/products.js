class Product {
    constructor(id,name,price) {
        this.id = id;
        this.name = name;
        this.price = price ;
    }

    getInfo(){
        return {
            id: this.id,
            name: this.name,
            price: this.price
        };
    }

    updatePrice(newPrice){
        this.price = newPrice;
    }
}

module.exports =  {Product};