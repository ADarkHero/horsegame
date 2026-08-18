var items;
var events;

fetch("items.json")
	.then(response => response.json())
	.then(json => {
		items = json;
		randomShop('item1');
		randomShop('item2');
		randomShop('item3');
	})
	.catch(error => {
		console.error(error);
	});

fetch("events.json")
	.then(response => response.json())
	.then(json => {
		events = json;
	})
	.catch(error => {
		console.error(error);
	});


setValue('horsepower', '20');
setValue('lifes', 3);
setValue('strong', rollD20());
setValue('kind', rollD20());
setValue('smart', rollD20());
setValue('dex', rollD20());
setValue('green', rollD20());
setValue('horsedollars', '20');
potentialAttack();
log("--------------------");


function log(text){
	console.log(text);
	document.getElementById('battleLog').innerHTML = text + '\r\n' + document.getElementById('battleLog').innerHTML;
}


function rollD20(){
	const rand = Math.floor(Math.random() * 20) + 1; //1 - 20
	
	log("🎲 A d20 rolled a  " + rand + ".");
	
	if(rand == 20){ unlockAchievement("Rolled a nat 20!"); }
	
	return rand;
}
function roll3D20(){
	var rand;
	rand = rollD20() + rollD20() + rollD20();
	return rand;
}
function roll6D20(){
	var rand;
	rand = rollD20() + rollD20() + rollD20() + rollD20() + rollD20() + rollD20();
	return rand;
}


function setValue(name, val){
	document.getElementById(name).innerHTML = val;
	
	switch(name){
		case "turn": 
			log("⏮️ The turn count was reset.");
			break;
		case "damage": //Don't log damage
			break;
		case "potentialDamage": //Don't log  potential skeleton damage
			break;
		default:
			log("Your " + name + " was/were set to " + val + ".");
	}
}

function raiseValue(name, val){
	document.getElementById(name).innerHTML = parseInt(document.getElementById(name).innerHTML) + val;
	
	//Only allow shop if more than 10 h$
	if(name === "horsedollars"){		
		if(parseInt(document.getElementById(name).innerHTML) >= 10){
			document.getElementById("shopbutton").disabled = false; 
		}
		else{
			document.getElementById("shopbutton").disabled = true; 
			unlockAchievement("You're almost into horse debt!");
		}
	}
	
	if(val !== 0){
		switch(name){
			case "turn": //log nothing for turn starts (unneccessary)
				break;
			case "lifes":
				if(val > 0){
					log("🧬 You gained " + val + " extra lifes!");
				}
				else{
					log("💀 You died.");
				}
				break;
			case "horsepower":
				if(val > 0){
					log("🚑 You healed " + val + " horsepower.");
				}
				else{
					log("💥 You took " + val*-1 + " damage.");
				}
				break;
			case "horsedollars":
				if(val > 0){
					log("🪙 You earned " + val + " horsedollars.");
				}
				else{
					log("🪙 You spent " + val*-1 + " horsedollars.");
				}
				break;
			case "sp":
				if(val > 0){
					log("🚑 The skeleton healed " + val + " sp.");
				}
				else{
					log("💥 You dealt " + val*-1 + " damage to the skeleton.");
				}
				break;
			default:
				if(val >= 1) {
					log("☝️ Your " + name + " was/were raised by " + val + ".");
				}
				else{
					log("👇 Your " + name + " was/were lowered by " + val*-1 + ".");
				}
		}
	}
}

function potentialAttack(){
	const hp = parseInt(document.getElementById('horsepower').innerHTML);
	const strong = parseInt(document.getElementById('strong').innerHTML);
	const kind = parseInt(document.getElementById('kind').innerHTML);
	const smart = parseInt(document.getElementById('smart').innerHTML);
	const dex = parseInt(document.getElementById('dex').innerHTML);
	const green = parseInt(document.getElementById('green').innerHTML);
	const weaponmod = parseInt(document.getElementById('weaponmod').innerHTML);
	
	const turn = parseInt(document.getElementById('turn').innerHTML);
	
	if(hp <= 5){
		damage = ((strong * kind) + (smart * dex ) * green) * weaponmod / 100;
	}
	else{
		damage = ((strong * kind) + (smart * dex ) + green) * weaponmod / 100;
	}
	
	setValue('damage', damage);
	setValue('potentialDamage', turn + ' - ' + turn*20);
}

function attack(){
	raiseValue('sp', parseInt(document.getElementById('damage').innerHTML) * -1);
	
	var sp = parseInt(document.getElementById('sp').innerHTML);
	if(sp <= 0){
		youWin();
	}
}

function gambling(){
	var profit = parseInt(document.getElementById('horsedollars').innerHTML) * ((rollD20()  / 10) - 1);
	profit = Math.round(profit);
	
	if(profit >= 0) { unlockAchievement("God, I love gambling!");  }
	
	raiseValue('horsedollars', profit);
}


function endTurn(){
	oppAttack();
	randomEvent();
	raiseValue('turn', 1);
	potentialAttack();
	log("--------------------");
}
function oppAttack(){
	var damage = parseInt(document.getElementById('turn').innerHTML) * rollD20();
	takeDamage(damage);
}
function takeDamage(damage){
	const hp = parseInt(document.getElementById('horsepower').innerHTML) - damage;
	raiseValue('horsepower', damage*-1);
	
	//lose life
	if(hp <= 0){
		raiseValue('lifes', -1);
		setValue('horsepower', 20);
		setValue('turn', -1); //Because it get's raised at the end of turn
		
		lifes = parseInt(document.getElementById('lifes').innerHTML);
		if(lifes <= 0){
			youDied();
		}
	}
}
function youDied(){
	window.location.href = "dead.html";
}
function youWin(){
	window.location.href = "win.html";
}



function randomEvent(){
	const randomEventChance = Math.floor(Math.random() * 2); //50%
	
	if(randomEventChance === 1){
		chosenEvent = Math.floor(Math.random() * 100);
		
		const filtered = events.filter(events => events.rarity <= rarity);
		filteredRandom = Math.floor(Math.random() * filtered.length);
		
		log(filtered[filteredRandom]["description"]);
		//Support for multiple functions
		const functions = filtered[filteredRandom]["function"].split(";");
		functions.forEach((element) => eval(element));
	}
}


function randomShop(id){
	rarity = Math.floor(Math.random() * 100) + 1; // 1 - 100
	
	const filtered = items.filter(item => item.rarity <= rarity);
	filteredRandom = Math.floor(Math.random() * filtered.length);
		
	addToShop(filtered[filteredRandom]["id"], id);
}
function addToShop(item, id) {
	document.getElementById(id + 'name').innerHTML = items[item]["name"];
	document.getElementById(id + 'description').innerHTML = items[item]["description"];
	document.getElementById(id + 'img').src = items[item]["img"];
}
function buyItem(id){
	raiseValue('horsedollars', -10);
	const filtered = items.filter(item => item.name === document.getElementById(id + 'name').innerHTML);
	
	//Support for multiple functions
	const functions = filtered[0]["function"].split(";");
	functions.forEach((element) => eval(element));
	
	//Roll new items
	randomShop('item1');
	randomShop('item2');
	randomShop('item3');
}



function unlockAchievement(text){
	document.getElementById('achievement').innerHTML = text;
	
	//Retrigger animation
	var el = document.getElementById('achievementContainer');
	el.style.animation = 'none';
	el.offsetHeight; /* trigger reflow */
	el.style.animation = null; 

}